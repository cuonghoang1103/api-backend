// Lệnh cài đặt và lời giải cùng chạy trong Bash, mỗi đề một kho mới.
export const init = String.raw`export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 LC_ALL=C TZ=UTC
export GIT_AUTHOR_DATE='2026-02-03T10:00:00+00:00'
export GIT_COMMITTER_DATE="$GIT_AUTHOR_DATE"
export GIT_EDITOR=true GIT_PAGER=cat
git init -q -b main --object-format=sha1
git config user.name 'Mira Vell'
git config user.email mira@vell.example
git config core.abbrev 7
git config core.autocrlf false
git config color.ui false`

export const lines = (...s) => s.filter(Boolean).join('\n')
export const put = (file, value) => "printf '%s\\n' '" + value.replaceAll('\n',"' '") + "' > " + file
export const add = (file, value, msg) => lines(put(file, value), 'git add -- ' + file, commit(msg))
export const commit = msg => 'git commit -qm "' + msg + '"'
export const edit = (file, value, msg) => lines(put(file, value), 'git commit -qam "' + msg + '"')
export const branch = name => 'git switch -q -c ' + name
export const main = 'git switch -q main'
export const log = 'git log --oneline'
export const graph = log + ' --graph --all --decorate'
export const status = 'git status -sb'
export const base = add('api.txt', 'port=80', 'Set port')
export const fork = lines(base, branch('rate'), add('limit', '10', 'Set limit'), main, add('zone', 'east', 'Set zone'))
export const conflict = lines(base, branch('tls'), edit('api.txt', 'port=443', 'Use TLS'), main,
  edit('api.txt', 'port=8080', 'Use proxy'), 'git merge tls || test -f .git/MERGE_HEAD')
export const bisect = lines(add('limit', '3', 'Allow three'), 'git tag good',
  add('a', 'a', 'Add notes'), edit('limit', '2', 'Tighten quota'), add('b', 'b', 'Add help'), add('c', 'c', 'Add FAQ'))
export const runBisect = lines('git bisect start HEAD good', 'git bisect run grep -qx 3 limit')
export const firstBad = "git bisect log | grep 'first bad commit'"
export const todo = lines(base, branch('page'), add('page', 'draft', 'Add page'),
  add('test', 'ok', 'Test page'), put('page', 'ready'), 'git commit -qam "fixup! Add page"')
export const autosquash = 'GIT_SEQUENCE_EDITOR=true git rebase -i --autosquash main'
export const backup = lines('git status -sb', 'git log --oneline main..HEAD', 'git branch before')

export function setup(repo) {
  const prep = lines(init, repo).split('\n').map(s => s.includes(' || ') ? '{ '+s+'; }' : s).join(' &&\n  ')
  return [
    'if lab=$(mktemp -d "\${TMPDIR:-/tmp}/git-lab-XXXXXXXX") && cd "$lab" &&',
    '  export HOME="$lab" &&',
    '  ' + prep + ' &&',
    '  git rev-parse --show-toplevel',
    'then',
    '  printf "Lab: %s\\n" "$lab"',
    'else',
    '  printf "STOP\\n" >&2',
    'fi'
  ].join('\n')
}

// Mỗi câu có một phép quan sát độc lập. Với dự đoán, chỉ công bố kết quả sau khi nộp.
export function choice(kind, title, story, repo, show, ask, options, why, hints, check) {
  return {kind, title, story, repo, show, ask, options, why, hints, check}
}
export const read = (...s) => choice('read', ...s)
export const predict = (...s) => choice('predict', ...s)
export const incident = (...s) => choice('incident', ...s)
export function order(title, story, repo, show, ask, steps, why, hints, check) {
  return {kind:'order', title, story, repo, show, ask, steps, why, hints, check, solve:lines(...steps)}
}
export function manual(title, story, repo, ask, solve, check, why, hints) {
  return {kind:'manual', title, story, repo, ask, solve, check, why, hints}
}
export function interview(title, story, repo, show, ask, answer, rubric, mistakes, hints) {
  return {kind:'interview', title, story, repo, show, ask, answer, rubric, why:mistakes, hints}
}
