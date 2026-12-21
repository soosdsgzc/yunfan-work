<div align="center">

<img src="mark.svg" width="76" alt="云帆飞翼">

# 云帆 Work 3.0

**从一句出差需求到可核对的申请，最后一步由本人决定。**

办公助手　·　出差申请　·　请假调休　·　合同用印

[在线体验](https://soosdsgzc.github.io/yunfan-work/)　·　[下载离线版](https://github.com/soosdsgzc/yunfan-work/raw/refs/heads/main/index.html)　·　[返回主页](https://github.com/soosdsgzc)

</div>

![云帆从一句差旅需求提取日期、目的地、交通方式和三项预算，生成可编辑的申请](docs/draft.png)

用户说「帮我申请出差」，往往还有一些细节没想好。云帆先把明确的信息填进表格，把没说清楚的项目留给本人。金额、日期、事由都能直接改。

这是基于云帆原有解析、表单校验和授权组件整理的公开演示。页面用本地规则解析文字，只在当前页面生成模拟回执。无需账号，不会调用在线模型或写入真实 OA。

## 一分钟跑通一份申请

进入[云帆助手](https://soosdsgzc.github.io/yunfan-work/)，可以直接使用预填的需求。

> 明天去上海出差两天，拜访客户，坐高铁，往返交通 600 元，每晚住宿 400 元，市内交通 120 元。

![云帆助手首页，可选择出差、请假或合同用印示例](docs/home.png)

1. 点「生成草稿」。两天出差住一晚，预算应是 **600 + 400 + 120 = 1,120 元**。
2. 点「核对申请」，检查申请人、目的地和费用。选「取消」可以回到原草稿。
3. 把市内交通改为 100 元，再核对一次。金额应更新为 **1,100 元**。
4. 点击「确认模拟提交」，在「模拟单据」里查看第一张回执。刷新后清空。

![核对弹窗显示本次申请摘要和取消、确认模拟提交两个选项](docs/review.png)

## 再试三种情况

| 操作 | 应该看见什么 |
| --- | --- |
| 只说「下周二去上海出差两天」 | 识别日期和城市，缺少事由、交通方式和预算的地方会提示补充 |
| 选择「请假调休」 | 切换成假期类型、日期、天数与请假事由，移除差旅预算字段 |
| 选择「合同用印」 | 逐项核对合同金额、法务审核编号和印章类型，缺少必填项时不能继续 |

**为什么要再核对一次？** 申请草稿可以反复修订。确认操作只对应当时看到的那份内容。改过金额或取消后，之前的确认就不能继续使用。同一次确认也不能重复生成回执。

## 本地运行与测试

直接打开仓库里的 `index.html` 即可离线体验。要修改源码，建议用 Node.js 22 或更高版本。

```sh
git clone https://github.com/soosdsgzc/yunfan-work.git
cd yunfan-work
npm ci
npm test
npm run build
```

| 文件 | 作用 |
| --- | --- |
| [intent.mjs](intent.mjs) | 意图判断、日期和预算字段提取、表单校验 |
| [Apply.jsx](Apply.jsx) 与 [Review.jsx](Review.jsx) | 可编辑草稿和确认弹窗 |
| [demo.mjs](demo.mjs) | 演示用的内存单据与一次性确认 |
| [demo.test.mjs](demo.test.mjs) | 预算、缺项、取消、内容变更与重复提交测试 |

课堂 OA 服务、真实员工资料、模型配置和私有制度未随演示版发布。请使用虚构信息。

[查看配套评测台](https://github.com/soosdsgzc/spectrum-eval)　·　[第三方许可](THIRD_PARTY_LICENSE.txt)　·　[反馈问题](https://github.com/soosdsgzc/yunfan-work/issues)
