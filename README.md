<div align="center">

<img src="mark.svg" alt="云帆 Work 3.0" width="76">

# 云帆 Work 3.0

**把一句出差安排变成可修改的申请单，核对后再提交。**

<img src="docs/stack.svg" width="456" alt="React 18 · JavaScript · esbuild · 9 tests"><br>
<sub>项目更新于 2026-12-27 19:30（北京时间）</sub>

**[试用工作台 ↗](https://soosdsgzc.github.io/yunfan-work/)** · [工作流程](#工作流程) · [产品复盘](https://github.com/soosdsgzc/soosdsgzc/blob/main/projects/yunfan.md)<br>
[技术实现](#技术实现) · [快速开始](#快速开始) · [下载离线版](https://github.com/soosdsgzc/yunfan-work/raw/refs/heads/main/index.html)

</div>

## 操作演示

打开[云帆助手](https://soosdsgzc.github.io/yunfan-work/)，直接发送预填的行程。核对时，试着把市内交通费从 **120 元改成 100 元**。回执上应该出现哪个金额？

[![云帆先起草 1,120 元申请，取消后改成 1,100 元，重新确认后查到模拟回执](docs/demo.gif)](https://soosdsgzc.github.io/yunfan-work/)

[工作台全图](docs/home.png) · [申请草稿](docs/draft.png) · [核对窗口](docs/review.png)<br>
[单据列表](docs/receipt.png) · [手机实机图](docs/mobile.png)

> 公开版用本地规则和虚构单据演示办公流程。无需登录或密钥，刷新即重置。确认只会生成模拟回执，不向企业系统发起审批。

## 工作流程

![一句话起草申请，取消后返回修改并重算，通过核对再确认，最后在我的单据查看模拟回执](docs/workflow.svg)

### 两天的行程只住一晚

> 明天去上海出差两天，拜访客户，坐高铁，往返交通 600 元，每晚住宿 400 元，市内交通 120 元。

| 环节 | 你可以怎么试 | 工作台应当怎么做 |
| --- | --- | --- |
| 起草 | 点「发送」 | 保留原话，填入目的地、起止日期、事由、交通方式和三笔费用 |
| 核对 | 点「核对申请」 | 住宿按过夜数计算，600 + 400 × 1 + 120 = **1,120 元** |
| 改价 | 点「取消」，把市内交通改成 100 元 | 保留其他字段，上一次核对失效，合计变为 **1,100 元** |
| 提交 | 重新核对，再点「确认模拟提交」 | 新生成一张回执。首次提交编号为 `DEMO-001` |
| 查单 | 打开「我的单据」，找「模拟完成」 | 对照目的地、提交金额与单号。原来的 1,120 元没有生成另一笔记录 |

**故意少说几项试试。** 只输入「下周二去上海出差两天」。已知的日期和地点会留下，事由、交通方式和预算等字段需要用户补全。缺项时不会生成回执。

## 七项技能

![云帆的七项技能，包括出差申请、差旅报销、请假、用印、查制度、费用分析和汇报](docs/skills.png)

| 想办的事 | 示例与判断依据 |
| --- | --- |
| 出差申请 | 往返费用算一次，住宿按晚数，市内交通按整段行程核对预算上限。 |
| 差旅报销 | 选已通过的杭州原单和 360 元高铁票。复制同一票号再核对，会在明细行提示重复。 |
| 请假调休 | 申请一天年假，核对日期范围、请假天数和示例余额。回执显示天数。 |
| 合同用印 | 合同名称和金额已知，仍要补法务审核编号、份数和印章类型。资料库提供示例。 |
| 查制度 | 搜「市内交通」，在条款里找到适用范围，再转到对应表单。 |
| 费用分析 | 选第三季度，分别看哪些组超支、哪些组还有结余。 |
| 汇报 PPT | 将季度数据整理成一页浏览器预览。公开版不生成 Office 文件。 |

「我的单据」还可以发起报价折扣和优惠券申请。工作台上的待办可以勾选，文件中心提供示例预览。

### 为什么同一季度有两个超支金额？

两组分别超支 1,300 和 450 元，一组节余 500 元。想找需要解释预算的组，看 **1,750 元**。想向负责人汇报整个季度的预算缺口，要扣去节余，看 **1,250 元**。[查看汇总逻辑](demo.mjs) · [复算两种口径](docs/verification.md)

## 技术实现

| 层次 | 技术与入口 | 负责什么 |
| --- | --- | --- |
| 工作台 | React 18 · [app.jsx](app.jsx) · [workspace.jsx](workspace.jsx) | 路由状态、示例身份、待办与最近单据 |
| 业务界面 | [skill-gallery.jsx](skill-gallery.jsx) · [panels.jsx](panels.jsx) | 技能入口、单据视图、资料库、季度汇报 |
| 规则 | [intent.mjs](intent.mjs) · [leave.mjs](leave.mjs) | 解析字段、计算晚数与费用、筛选原单、检查假期 |
| 人工核对 | [Apply.jsx](Apply.jsx) · [Review.jsx](Review.jsx) | 展示草稿，等待用户决定取消或确认 |
| 模拟办理 | [demo.mjs](demo.mjs) | 将一次核对绑定到当时的表单，校验后写入回执和单据快照 |
| 打包 | [esbuild](build.mjs) | 脚本、样式和图标写入单一 HTML，页面禁止对外发起数据连接 |

[技术详解与调用时序](docs/architecture.md) 追踪一次从 `draft` 到 `review` 再到 `submit` 的调用，也解释报销为什么还要检查原单状态。

<details>
<summary>目录结构 · 从表单找到校验规则</summary>

```text
yunfan-work/
├── app.jsx                       工作台入口与示例用户
├── workspace.jsx                 首页、待办、最近单据
├── skill-gallery.jsx             七项技能的入口
├── Apply.jsx / Review.jsx        表单与核对窗口
├── intent.mjs / leave.mjs        字段、金额与假期规则
├── demo.mjs / panels.jsx         模拟办理、单据与费用分析
├── demo.test.mjs                 业务断言
├── build.mjs / index.html        打包脚本和可直接打开的成品
└── docs/                         演示、调用时序和验收
```

</details>

## 快速开始

**直接用**　[试用工作台](https://soosdsgzc.github.io/yunfan-work/) 或下载页首的离线版，用现代浏览器打开 `index.html`。只填虚构信息，无需配置环境变量。

**改源码**　建议使用 Node.js 22.13 或更新版本和 npm。

```sh
git clone https://github.com/soosdsgzc/yunfan-work.git
cd yunfan-work
npm ci
npm test
npm run build
```

构建后重新打开根目录下的 `index.html`。要替换示例，在 [demo.mjs](demo.mjs) 修改 `prompts` 和 `sampleItems`，随后重新构建。

## 测试与验收

[9 项自动化测试](demo.test.mjs) 覆盖缺项、预算、撤销、改价、重复提交、关联原单、票据、表单恢复与季度汇总。下面这条命令单独验证同一次核对不能生成两张回执。

```sh
node --test --test-name-pattern="撤销授权" demo.test.mjs
```

[逐步验收与可执行示例](docs/verification.md) · [设计复盘](https://github.com/soosdsgzc/soosdsgzc/blob/main/projects/yunfan.md) · [配套评测台](https://github.com/soosdsgzc/spectrum-eval) · [第三方许可](THIRD_PARTY_LICENSE.txt) · [反馈](https://github.com/soosdsgzc/yunfan-work/issues) · [个人主页](https://github.com/soosdsgzc)
