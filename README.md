# 芒种之前 · 第三幕至终章

[直接在线试玩，无需登录](https://mangzhong-spring-907.friendlyeave512.chatgpt.site/)

[下载本分支源码](https://github.com/yuxin907/mangzhong-winter/archive/refs/heads/spring-finale.zip)

[直达农户求水场景](https://mangzhong-spring-907.friendlyeave512.chatgpt.site/?preview=plea)（独立试玩，不会覆盖正式进度）

本版统一了求水、工厂和终章的人物比例，调整了对话框和水闸操作位置。支持拖动消息或点选转交，新增田间分水、蓄水方案、分水闸撤销与提示、结局图鉴和从求水处重试。音效与触感可在菜单切换，振动取决于设备支持。

## 试玩

解压整个压缩包，直接打开 spring/index.html。第一次进入没有冬修记录时，会采用可完成全部任务的示例局。也可以打开 winter/index.html 从第二幕玩起，结算后点「进入春灌」。这里的第二幕来自原版冬修工程的副本，结算页增加了跳转。第一幕和你们参考网址上的自定义工程不在包内。

第三幕打开后点发光的调度室。签收后去主渠水闸，把红柄往上拉。按土壤水分从低到高给三块田各送一滴水后，去支渠处理求水请求。可拉动支闸，也可将农户消息送到调度室。拖不动时，点消息再点调度室。回到梯田先用蓄水，再接通上下两条支渠，按指令分水。工厂先开基本生产线，有余量和批复才可追加。结局页可回看法典并保存 PNG。

手机适合横屏，竖屏时游戏会自动旋转。右上角菜单可关音效、导入记录、重选秋冬开局。进度保存在本机浏览器，清理站点数据会清掉进度。某些浏览器限制本地网页存储，跨浏览器时建议保存并导入第二幕 JSON。

## 与前两幕对接

最少改动的接法是保留小组原站，把 spring 文件夹放到主站同一域名下。把调用下面函数的按钮接在原第二幕结算处。不要把用户身份信息放入存档。

```js
function enterSpring(winterResult) {
  const payload = JSON.stringify(winterResult)
  const target = new URL('./spring/index.html', location.href)
  target.hash = 'winter=' + encodeURIComponent(payload)
  location.assign(target.href)
}
```

若第二幕位于 winter 子目录，则将路径改成 ../spring/index.html。见 winter/game.js 内的 enterSpring 事件。若使用原版 WinterRules，传入 WinterRules.spring(state) 的返回值。其他引擎按 examples 文件夹内的 JSON 映射。URL 片段只用于本地传递决策，接收后会尝试移除。明确传入片段会开始一轮新春灌。

同源部署也可写入 localStorage 的 mangzhong.spring.input.v1 再切场。读取优先级为显式 winter 片段、本局续玩、新的同源冬修输入、演示开局。重复进入请用显式片段确保重新开始。第三幕已加载时，还支持发送 mangzhong:winter-complete 自定义事件，detail 为同一记录，玩家确认后切换。不同域名之间不能共享本地存储，可在游戏菜单手动导入。

* 输入校验要求 version 为 1。秋季平原与水库合计 5 滴，水库为 2 或 3 滴。冬季维修工程必须互异，数量等于 4 减水库滴数。水情取 silt、normal、drought。工程取 canal、pipe、dam。订单取 pending 或 declined。水量、运力和模拟批复都在本地重新计算。
* 春灌进度在 mangzhong.spring.progress.v1，结算写入 mangzhong.spring.result.v1，并发送 mangzhong:spring-complete 事件。接收方若统计局数应对同一局回看结局去重。
* spring/winter-data.js 沿用上一幕水情和工程计算。spring/rules.js 管理滴数、分水槽和结局。spring/game.js 管理场景、触控与自动存档。spring/report.js 绘制成绩单。spring/art 下有场景图、控件和字体授权。更改中文文案时应更新字体子集，或使用系统中文字体。
* 使用 Node.js 运行 node qa-spring.cjs 验证 216 组规则组合、无效输入和分水槽解法。运行 node verify-spring.cjs 可复测分支路线与旧存档。运行 node pack.cjs 生成第三幕到终章的单文件。发布时仅需 spring 静态目录，托管需允许加载同源 WebP、PNG、WOFF、JS 与 CSS。

## 调度与教学取舍

丘陵求水农户是五块田中的一号田。优先处理改变顺序，消耗一滴新水和一滴主渠运力，不重复计入需求。基本供水不可保障时，调度室维持原顺序。擅自开闸先预演，回退不扣水，保留违规结果按一滴无计划用水处理并触发遗憾结局。法典记录知识接触，成绩单另记首次操作和纠正。渠水量不足或过渠受阻时不会用拼图抹掉冬修后果。提前供水加上蓄水已够五滴时，可以直接去工厂。

申请追加用水且基本供水可行、仍有至少一滴余水时才模拟批准。工厂在农田和基本生产都完成后才允许消耗追加水，玩家也可保留余水。水量单位、作业顺序、模拟审批条件和结局均为游戏设定。对话、空闲提示和复盘根据本局状态组合，离线可用，未连接在线模型。场景是灌区意象，不作地理测绘或真实水工操作指引。

法规查阅见 [四川省人大常委会公告第 48 号](https://www.scspc.gov.cn/cwhgg/201912/155765.html) 中的第二十五、三十一、三十二、三十五、三十九和四十五条，以及《节约用水条例》第三十条。用于正式展陈前，建议由项目负责老师或主管单位复核文字和最新法规。

## 复测路线

1. 天府丰年。水库 2 滴，渠道淤积，修主渠与管网，提交申请。协调供水后完成追加单。也可先预演违规，再重新处理。
2. 芒种如约。水库 3 滴，平水，修塘堰，放弃追加单。协调后先送一滴，四滴蓄水补足丘陵剩余需求。
3. 一季之憾。水库 3 滴，渠道淤积，只修管网。即使分水槽全接好，仍有一块田缺水。也可在求水时坚持违规，观察不同的复盘。
