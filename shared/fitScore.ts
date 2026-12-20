import { skillAliases, verifiedSkills } from './knowledge'

function normalize(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ').replace(/\s+/g, ' ').trim()
}

function canonicalSkill(value: string): string | null {
  const needle = normalize(value)
  for (const [canonical, aliases] of Object.entries(skillAliases)) {
    if (aliases.some((alias) => needle === alias || needle.includes(alias))) return canonical
  }
  const verified = verifiedSkills.find((skill) => normalize(skill) === needle)
  return verified ? normalize(verified) : null
}

export function documentedSkillSet() {
  return new Set(verifiedSkills.map((skill) => canonicalSkill(skill) ?? normalize(skill)))
}

export function scoreFit(required: string[], preferred: string[]) {
  const documented = documentedSkillSet()
  const requiredNorm = required.map((skill) => ({ raw: skill, key: canonicalSkill(skill) ?? normalize(skill) }))
  const preferredNorm = preferred.map((skill) => ({ raw: skill, key: canonicalSkill(skill) ?? normalize(skill) }))

  const matchedRequired = requiredNorm.filter((skill) => documented.has(skill.key))
  const matchedPreferred = preferredNorm.filter((skill) => documented.has(skill.key))
  const missingRequired = requiredNorm.filter((skill) => !documented.has(skill.key))

  const requiredScore = requiredNorm.length ? matchedRequired.length / requiredNorm.length : 0
  const preferredScore = preferredNorm.length ? matchedPreferred.length / preferredNorm.length : 0
  const percent = Math.round((requiredScore * 0.8 + preferredScore * 0.2) * 100)

  return {
    percent,
    formula: '80% required-skill coverage + 20% preferred-skill coverage, using documented portfolio skills only',
    matchedRequired: matchedRequired.map((skill) => skill.raw),
    matchedPreferred: matchedPreferred.map((skill) => skill.raw),
    missingRequired: missingRequired.map((skill) => skill.raw),
  }
}
