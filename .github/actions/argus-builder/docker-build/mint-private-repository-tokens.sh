#!/usr/bin/env bash
set -euo pipefail

: "${DEFAULT_OWNER:?DEFAULT_OWNER is required}"
: "${PRIVATE_REPOSITORIES:?PRIVATE_REPOSITORIES is required}"
: "${GITHUB_APP_ID:?GITHUB_APP_ID is required}"
: "${GITHUB_PRIVATE_KEY:?GITHUB_PRIVATE_KEY is required}"
: "${GITHUB_OUTPUT:?GITHUB_OUTPUT is required}"
: "${RUNNER_TEMP:?RUNNER_TEMP is required}"

_github_api_url="${GITHUB_API_URL:-https://api.github.com}"

declare -A _repositories_by_owner=()
while IFS= read -r _entry; do
  _entry="${_entry#"${_entry%%[![:space:]]*}"}"
  _entry="${_entry%"${_entry##*[![:space:]]}"}"
  [[ -z "${_entry}" ]] && continue

  _owner="${DEFAULT_OWNER,,}"
  _repository="${_entry}"
  if [[ "${_entry}" == */* ]]; then
    if [[ ! "${_entry}" =~ ^([^/]+)/([^/]+)$ ]]; then
      echo "::error::private repository must be a name or owner/name slug: ${_entry}"
      exit 1
    fi
    _owner="${BASH_REMATCH[1],,}"
    _repository="${BASH_REMATCH[2]}"
  fi
  if [[ ! "${_owner}" =~ ^[A-Za-z0-9]([A-Za-z0-9-]{0,37}[A-Za-z0-9])?$ ]]; then
    echo "::error::invalid GitHub repository owner: ${_owner}"
    exit 1
  fi
  if [[ ! "${_repository}" =~ ^[A-Za-z0-9_.-]+$ \
    || "${_repository}" == "." \
    || "${_repository}" == ".." \
    || ${#_repository} -gt 100 ]]; then
    echo "::error::invalid private repository: ${_entry}"
    exit 1
  fi
  if [[ -n "${_repositories_by_owner[${_owner}]:-}" ]]; then
    _repositories_by_owner["${_owner}"]+=",${_repository}"
  else
    _repositories_by_owner["${_owner}"]="${_repository}"
  fi
done < <(printf '%s\n' "${PRIVATE_REPOSITORIES}" | tr ',' '\n')

if [[ ${#_repositories_by_owner[@]} -eq 0 ]]; then
  echo "::error::private_repositories did not contain a repository"
  exit 1
fi

_base64url() {
  openssl base64 -A | tr '+/' '-_' | tr -d '='
}

_now="$(date +%s)"
_header="$(printf '%s' '{"alg":"RS256","typ":"JWT"}' | _base64url)"
_payload="$(printf '{"iat":%s,"exp":%s,"iss":"%s"}' \
  "$((_now - 60))" "$((_now + 540))" "${GITHUB_APP_ID}" | _base64url)"
_unsigned_token="${_header}.${_payload}"
_key_file="$(mktemp "${RUNNER_TEMP}/private-repositories-key.XXXXXX")"
trap 'rm -f "${_key_file}"' EXIT
chmod 0600 "${_key_file}"
printf '%s' "${GITHUB_PRIVATE_KEY}" > "${_key_file}"
_signature="$(printf '%s' "${_unsigned_token}" \
  | openssl dgst -sha256 -sign "${_key_file}" \
  | _base64url)"
_jwt="${_unsigned_token}.${_signature}"

_secret_files=()
_token_paths=()
while IFS= read -r _owner; do
  _installation_id="$(curl -fsS \
    --header "Accept: application/vnd.github+json" \
    --header "Authorization: Bearer ${_jwt}" \
    --header "X-GitHub-Api-Version: 2022-11-28" \
    "${_github_api_url}/orgs/${_owner}/installation" \
    | jq -er '.id')"
  _request_body="$(jq -cn \
    --arg repositories "${_repositories_by_owner[${_owner}]}" \
    '{repositories: ($repositories | split(",")), permissions: {contents: "read"}}')"
  _token="$(curl -fsS \
    --request POST \
    --header "Accept: application/vnd.github+json" \
    --header "Authorization: Bearer ${_jwt}" \
    --header "X-GitHub-Api-Version: 2022-11-28" \
    --data "${_request_body}" \
    "${_github_api_url}/app/installations/${_installation_id}/access_tokens" \
    | jq -er '.token')"
  echo "::add-mask::${_token}"

  _secret_id="private_repositories_github_token_${_owner}"
  _token_path="${RUNNER_TEMP}/${_secret_id}"
  umask 077
  printf '%s' "${_token}" > "${_token_path}"
  _secret_files+=("${_secret_id}=${_token_path}")
  _token_paths+=("${_token_path}")
done < <(printf '%s\n' "${!_repositories_by_owner[@]}" | sort)

{
  echo 'secret_files<<EOF'
  printf '%s\n' "${_secret_files[@]}"
  echo 'EOF'
  echo 'token_paths<<EOF'
  printf '%s\n' "${_token_paths[@]}"
  echo 'EOF'
} >> "${GITHUB_OUTPUT}"
