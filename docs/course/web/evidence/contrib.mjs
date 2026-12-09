// Contribution table of the Web report (chapter 7), counted from git history of the three repos.
// Run from anywhere: node docs/course/web/evidence/contrib.mjs [parent-folder-of-the-three-repos]
// After commit authors are rewritten, update MEMBERS (git author names or emails per person) and rerun.
import { execFileSync } from "node:child_process"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"

const parent = resolve(process.argv[2] ?? fileURLToPath(new URL("../../../../../", import.meta.url)))
const REPOS = ["wattprint-nextjs", "wattprint-fastapi", "wattprint-expo"]
// One entry per person; a commit counts for the person whose `match` list contains its author name or email.
const MEMBERS = [
  { name: "Nguyễn Trường Giang", match: ["dafoggo", "ntgiang141105@gmail.com"] },
  { name: "Lê Thị Hà", match: ["hlee1405", "165295498+hlee1405@users.noreply.github.com"] },
  { name: "Nguyễn Thị Quỳnh Trang", match: ["tranglou1003", "165119567+tranglou1003@users.noreply.github.com"] },
]
// Lines of these files are not counted (generated or binary): lockfiles, JSON, images, Word files.
const EXCLUDE = ["*lock*", "*.svg", "*.png", "*.jpg", "*.docx", "*.json"].map((p) => `:(exclude)${p}`)

const git = (repo, args) =>
  execFileSync("git", ["-C", resolve(parent, repo), ...args], { encoding: "utf8", maxBuffer: 1 << 29 })
const who = (name, email) =>
  MEMBERS.findIndex((m) => m.match.includes(name) || m.match.includes(email))

const commits = MEMBERS.map(() => ({ all: 0, web: 0 }))
const lines = MEMBERS.map(() => 0)
const unknown = new Set()
for (const repo of REPOS) {
  const log = git(repo, ["log", "--no-merges", "--numstat", "--format=@@%an|%ae", "--", ".", ...EXCLUDE])
  let cur = -1
  for (const row of log.split("\n")) {
    if (row.startsWith("@@")) {
      const [name, email] = row.slice(2).split("|")
      cur = who(name, email)
      if (cur < 0) unknown.add(`${name} <${email}>`)
    } else if (cur >= 0) {
      const m = /^(\d+)\t(\d+)\t/.exec(row)
      if (m) lines[cur] += Number(m[1]) + Number(m[2])
    }
  }
  // Commit counts include merge-free history of the whole repo (not only the files filtered above).
  for (const row of git(repo, ["log", "--no-merges", "--format=%an|%ae"]).split("\n").filter(Boolean)) {
    const [name, email] = row.split("|")
    const i = who(name, email)
    if (i < 0) unknown.add(`${name} <${email}>`)
    else {
      commits[i].all++
      if (repo === "wattprint-nextjs") commits[i].web++
    }
  }
}

const sum = (xs) => xs.reduce((a, b) => a + b, 0)
const pct = (x, total) => ((100 * x) / total).toFixed(1).replace(".", ",")
const nf = (n) => n.toLocaleString("fr-FR").replace(/\s/g, " ")
const tc = sum(commits.map((c) => c.all)), tw = sum(commits.map((c) => c.web)), tl = sum(lines)
console.log("| Thành viên | Commit (3 repo) | % | Commit (repo Web) | % | Dòng thêm + xóa (3 repo) | % |")
console.log("|---|---:|---:|---:|---:|---:|---:|")
MEMBERS.forEach((m, i) =>
  console.log(`| ${m.name} | ${commits[i].all} | ${pct(commits[i].all, tc)} | ${commits[i].web} | ${pct(commits[i].web, tw)} | ${nf(lines[i])} | ${pct(lines[i], tl)} |`)
)
console.log(`| Tổng | ${tc} | 100 | ${tw} | 100 | ${nf(tl)} | 100 |`)
if (unknown.size) console.log(`\nAuthors not in MEMBERS (not counted): ${[...unknown].join("; ")}`)
