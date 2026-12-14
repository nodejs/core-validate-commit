import { describe, test } from 'node:test'
import Commit from '../../lib/gitlint-parser.js'
import Validator from '../../index.js'
import subsystem from '../../lib/rules/subsystem.js'
import titleLength from '../../lib/rules/title-length.js'
import lineLength from '../../lib/rules/line-length.js'

describe('revert exemptions', () => {
  for (const rule of [subsystem, titleLength, lineLength]) {
    for (const [title, expected] of [
      [`Revert "unknown: ${'x'.repeat(80)}"`, 'skip'],
      [`unknown: ${'x'.repeat(80)}`, 'fail']
    ]) {
      test(`${rule.id}: ${expected}`, (t) => {
        const context = new Commit({
          sha: 'abc',
          author: { name: 'Example', email: 'example@example.com', date: '2020-01-01' },
          message: `${title}\n\n${'x'.repeat(80)}`
        }, new Validator())
        const reports = []
        context.report = report => reports.push(report)
        rule.validate(context, { options: rule.defaults })
        t.assert.strictEqual(reports[0].level, expected, rule.id)
      })
    }
  }
})
