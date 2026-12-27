# 云帆 Work · 验收记录与复现

[返回项目](../README.md) · [调用时序](architecture.md) · [自动化测试](../demo.test.mjs)

在仓库根目录运行 `npm test`，本版 9 项通过。下列步骤把用户看到的现象对应到实际断言，额外的手动检查单独列出。

## 改过一笔钱，旧确认还能用吗

打开[演示](https://soosdsgzc.github.io/yunfan-work/)，按「发送 → 核对申请 → 取消」操作。把市内交通从 120 改成 100，重新核对并确认。第一次只应看到一张 1,100 元的模拟回执。

![提交后的我的单据，第一行记录了模拟完成的出差单](receipt.png)

在本地根目录直接执行下方命令。它在内存中故意拿旧标识提交新金额，随后再重复一次有效提交。

```sh
node --input-type=module <<'JS'
import assert from 'node:assert/strict'
import { draft, prompts, mockOffice, quarterlyReport } from './demo.mjs'
const day = '2026-12-21'
const form = draft(prompts.plane, day)
const { request, receipts } = mockOffice(day, { 姓名: '小帆', 职级: 'P6' })
const submit = token => request('submit', { form, token, approved: true })
const old = await request('review', { form })
assert.equal(old.amount, 1120)
form.fields['市内交通预算（元）'] = '100'
assert.equal((await submit(old.token)).ok, false)
const next = await request('review', { form })
assert.equal(next.amount, 1100)
assert.equal((await submit(next.token)).ok, true)
assert.equal((await submit(next.token)).ok, false)
assert.equal(receipts.length, 1)
const q = quarterlyReport('三季度')
assert.deepEqual([q.excess, q.net], [1750, 1250])
console.log(receipts[0].no, receipts[0].amount, q.excess, q.net)
JS
```

预期输出为 `DEMO-001 1100 1750 1250`。前两项来自出差单，后两项来自独立的季度示例。

## 边界检查

| 操作 | 预期结果 | 检查方式 |
| --- | --- | --- |
| 只说目的地和日期 | 保留已识别字段，预算缺失时核对失败 | 自动化与手动 |
| 点取消后重用上次核对 | 不产生回执 | 自动化 |
| 选杭州原单并报销 360 元 | 单据保留票号，原单从可用列表移除 | 自动化与手动 |
| 同一日两行市内交通各 80 元，且票号相同 | 第二行分别出现重复票号和累计超额提示 | 自动化 |
| 恢复草稿 | 只恢复输入，仍需确认 | 自动化 |
| 刷新演示页面 | 回到内置示例，刚创建的回执消失 | 手动 |
| 在手机上打开「我的单据」 | 能查看模拟回执金额和状态 | [实机图](mobile.png) |

## 读懂第三季度

[示例源数据](../demo.mjs) 中，实际支出为 23,850 元。只加正差得到 1,300 + 450 = **1,750 元**，纳入另一组节余后得到 1,750 − 500 = **1,250 元**。如果季度总览和分组明细看起来差了 500 元，先确认页面取的是 `net` 还是 `excess`。
