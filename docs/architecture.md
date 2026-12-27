# 云帆 Work · 从一句话到一张回执

[返回项目](../README.md) · [验证这条路径](verification.md)

同一个人刚看过 1,120 元的申请，随后把交通费改了。旧的确认还能不能用？这件事分成两步处理。界面展示新的合计，模拟办理层再确认收到的表单与用户刚核对的那一份完全一致。

## 调用顺序

```mermaid
sequenceDiagram
    actor U as 申请人
    participant F as Apply 与 Review
    participant R as 解析与校验
    participant O as mockOffice
    U->>F: 输入上海两天的行程
    F->>R: draft / parse
    R-->>F: 可编辑字段与原话
    F->>O: review(form)
    O->>R: inspect 并核对可用原单
    alt 缺字段或规则未通过
        O-->>F: 返回字段错误，保留草稿
    else 核对通过
        O-->>F: 返回金额、申请人及本次核对标识
        alt 用户取消
            F->>O: invalidate
            O-->>F: 作废核对，允许继续改
        else 用户确认
            F->>O: submit(form, token, approved)
            O->>O: 再校验并比对表单快照
            alt 标识过期或内容改变
                O-->>F: 要求重新核对
            else 一致
                O->>O: 消耗标识，写入回执与单据
                O-->>U: 模拟完成
            end
        end
    end
```

## 数据在哪儿

| 路径 | 关键数据 | 生命周期 |
| --- | --- | --- |
| [app.jsx](../app.jsx) | 上海时区的当天日期、示例用户、工作台缓存 | 页面初始化时创建 |
| [demo.mjs](../demo.mjs) | `prompts`、`sampleItems`、`sampleForm` | 根据当天日期生成示例 |
| [intent.mjs](../intent.mjs) | `fields`、报销明细 `rows`、按字段定位的 `errors` | 编辑与核对时计算 |
| [Apply.jsx](../Apply.jsx) / [Review.jsx](../Review.jsx) | 当前草稿和等待用户处理的对话框 | 取消会保留输入，恢复草稿后仍需确认 |
| [demo.mjs](../demo.mjs) | `pending`、`receipts`、`items` | 同一个工作台实例共享，刷新清空 |

## 三类动作

`mockOffice(day, person)` 返回 `request` 和两个可观察的列表。以下都是浏览器内函数调用。

| 调用 | 成功结果 | 失败时会怎样 |
| --- | --- | --- |
| `request('review', { form })` | 先清除旧核对，记录本次随机标识和序列化表单，返回姓名、标题、金额等 | 按字段返回错误，无法沿用上一次核对 |
| `request('invalidate')` | 清空待确认记录 | 重复取消不产生单据 |
| `request('submit', { form, token, approved: true })` | 再次校验，要求确认值、标识、序列化内容都匹配，成功后先消费标识再写回执 | 改价、未确认或重复提交会失败 |

此处的随机标识只服务于单页面里的交互一致性。真实审批所需的身份认证、服务端授权、并发控制和审计均未接入。

## 两道金额检查

- **预算**　`inspect` 以结束日减开始日得到住宿晚数。当天往返时住宿费为零。示例职级 P6 的市内交通预算上限为出差自然日数 × 150 元，两天可填 300 元。
- **报销**　先按票据行校验。票号去除首尾空格并转为大写后，在这一张单内去重。市内交通按票据日期分组，以分为单位累计。同一天两张各 80 元的票合计 160 元，会超过示例标准。

这些数值用于演示产品规则，不代表通用差旅标准。

## 为什么杭州能报销，刚提交的上海单却选不到

[`tripsFor`](../intent.mjs) 要求出差单状态为「已通过」、未报销，且没有关联的审批中或已通过的报销单。杭州是预置的合格原单。上海刚生成的状态是「模拟完成」，不会进入该列表。杭州报销成功时会同步设置 `reimbursed`，再打开表单时已无法重复选择。

## 本地构建

[build.mjs](../build.mjs) 从 `app.jsx` 开始打包，嵌入图标和三份样式表。构建产物的内容安全策略包含 `connect-src 'none'`。离线版没有在线模型、企业资料或 OA 接口，修改示例与规则后须重新运行 `npm run build`。
