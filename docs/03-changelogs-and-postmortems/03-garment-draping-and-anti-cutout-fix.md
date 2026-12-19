# #3 消除成衣“贴片/剪贴画感”深度重构（18 套高定立体包裹工程）

> **对应迭代阶段**：成衣贴合度、光学体积感与无袖/有袖肩袖体系全量重写  
> **触发审查截图**：
> - `/public/assets/aistudio/image_06808afb.png`（`celadon-pipa-corset-dress` 无袖款）
> - `/public/assets/aistudio/image_27861f94.png` / `image_e2cb2fad.png`（`paris-tweed-ensemble` 粗花呢有袖款）
> **核心模块**：`src/packages/skeletal-tryon-engine/patternBlocks.ts`、`fabricDefs.ts`、`renderer.ts`、`src/components/vector-core/TryOnArchitectureWorkbench.tsx`

---

## 一、问题现象（为什么看着像“把衣服贴纸糊在模特身上”？）

通过对比两张线上截图与底层 SVG 输出，发现看似不同的两件成衣实则暴露了同一套结构性缺陷：

1. **有袖款肩线“穿帮露肉”（`parisTweed` 等）**：
   - 在粗花呢外套肩头上方，左右各多出两块突兀的裸色皮肤三角形（斜方肌与三角肌顶高于服装肩线且与袖山错位）。
2. **无袖/削肩款呈现“硬直梯形盖板”（`celadonPipaGown` 等）**：
   - 无袖礼服胸前直接拉两条斜直线连向肩头外侧，形成上窄下宽的平面盾牌；布料僵直浮在裸肩锁骨前方，既没有向内弯曲贴合胸肋的**削肩月牙袖窿弧**，也没有任何压痕阴影。
3. **立领与领口像“浮在脖子前的纸条”**：
   - 旗袍/立领仅绘制了颈前一块矩形/微弧片，脖子背面看不到绕过去的暗色后领内壁，领下也缺少投在皮肤上的接触阴影。
4. **整件衣服缺乏向人体背部转折的“圆柱体积感”**：
   - 单纯 45° 线性填充无法交代“正中受光 → 胸肋两侧收暗转向背部”的圆柱弧度，导致成衣视觉上平得像一块矢量色卡。

---

## 二、专业制版与光学视角根因诊断

1. **素体肩部与衣身肩部未共享同一解剖包络函数（Root Cause 1）**：
   - `renderer.ts` 中的裸肩 `outerStart` 最高点位于 `y ≈ 148.7~152.5`，而 `patternBlocks.ts` 里手写的 bodice 肩点用固定偏移 `shoulderY - 1`，两者在屈臂/倾肩姿态下发生几何倒挂（裸皮高于服装 `~4-7px`）；同时袖山顶端也未锁死到衣身 `shOuter`。
2. **Bodice 版型缺少 `isSleeveless` 双构型分支（Root Cause 2）**：
   - 无袖成衣（`defaultSleeveBlock: 'sleeveless'` 或用户手动切换 `无袖露肩款`）共用有袖的宽肩外轮廓，却失去了袖管的遮挡，直接退化为贴片梯形。
3. **渲染栈缺少「颈后内壁层」与「皮肤接触阴影层」（Root Cause 3）**：
   - 服装的所有元素都叠在 `renderEditorialNeckAndUpperTorso` 之上，无法表达立领环绕颈柱的 3D 前后空间顺序；同时布边与皮肤零接触投影（Contact Ambient Occlusion）。
4. **缺乏水平柱面明暗叠加着色器（Root Cause 4）**：
   - `fabricDefs.ts` 没有横向（`x: 0% -> 100%`）的体积折影渐变。

---

## 三、全量重构方案（覆盖全部 18 套高定成衣）

### 1. 解剖级「真肩包络与袖山 1:1 咬合引擎」
- **素体微调（`renderer.ts`）**：微调 `lDeltoidCtrl/rDeltoidCtrl`（`0.56 * r0`）与 `lTrapCtrl/rTrapCtrl`（`neckBaseY + 11.2`），消除不自然的耸肩鼓包；优化 `solveBareArmGeometry` 上内臂回切路径（`innerArmpitStart -> p0`），防止 `armFront` 抬臂时腋窝肤色盖住抹胸领口。
- **共享肩锚点函数 `solveGarmentShoulderAnchors(rig, easeX=3.0, easeY=2.0)`（`patternBlocks.ts`）**：
  - 衣身肩斜从 `neckAnchor` 经 `trapCtrl`、`deltoidCtrl` 平滑兜过裸肩最高点抵达 `shOuter`，保证所有有袖成衣在全姿态下**严格覆盖裸皮上方 `>= 2px`**；
  - `renderSleeveBlock`（`tailored`、`lantern`、`bell`、`kimonoWide`、`capeSlit`）外袖山顶点 1:1 锁定 `shSide.shOuter`（`alignWeight: 0.95`），杜绝肩袖错位。
- **Set-in Armscye 精裁内弧袖窿**：有袖衣身到达 `shOuter` 后不再拉直线，而是向内优雅画弧拐入前腋窝 `axL/axR`，与底下无缝连续的袖片重叠咬合，零背景漏缝。

### 2. 无袖与有袖自动双形态切换（`isSleeveless` 分支 · 全 18 套生效）
- 当 `activeSleeve === 'sleeveless'` 时（包括默认无袖的 `celadonPipaGown`、`modernCheongsam` 以及任意切换为无袖的款式），上衣自动退去肩宽，从领根角 `halterCollarBaseL/R` 顺着**向胸心内收的削肩月牙弧（Cutaway Halter Crescent）**滑入前腋点 `halterAxL/R`（`chL + 4.4`）；
- 为 `celadonPipaGown` 与 `pipedMandarinVest` 在无袖态增加沿袖窿弧的**精致撞色细滚边**；
- `vNeck` 与围裹款同步投射 `halterSkinShadowSvg` / `vNeckContactShadow` 皮肤暗影。

### 3. 3D 环绕式立领 & 半高领体系（`collarBackSvg` + `contactShadowSvg`）
- 新增 `buildStandCollarSuite` 与 `buildMockNeckBackAndShadow`；
- **`renderTryOnLookSvg` & `renderCoutureFlatPatternSvg` & `TryOnArchitectureWorkbench` 层序升级**：
  1. `bodiceBlocks.collarBackSvg` → **渲染在裸颈与素体之后**（真正在脖子后面绕过去）；
  2. `renderEditorialNeckAndUpperTorso`（模特颈部与锁骨素体）；
  3. `bodiceBlocks.contactShadowSvg` → **贴于裸肤表面之上、成衣主体之下**（领根、V 领、莲瓣抹胸、斜肩带、削肩弧的接触柔影）；
  4. `bodiceBlocks.mainSvg`（成衣前身）。

### 4. 躯干水平柱面明暗着色器（`fabricDefs.ts` · `depthShadeFill`）
- 新增 6 段式横向 `linearGradient`（`#14110F 0.18 -> 0.04 -> #FFFFFF 0.08 -> 0 -> 0.07 -> 0.22`，欧根纱减半透光），并通过 `renderTailoredPath` / `renderSeamlessTailoredPath` 注入全 18 套 bodice 的正片与立体省道光影中。

---

## 四、量化验收结果（全量脚本实测）

- **全量渲染覆盖**：`4 位模特 × 18 套成衣 × 10 种秀场姿态 + 4×18 平面纸样 + 4 定妆照 + 有袖/无袖切替测试 = 828 张 SVG`，**`0` 例 `NaN` / `undefined` / 缺失渐变 ID**。
- **肩头露肉数学校验**：对全 10 套秀场姿态（含举臂扶领、双叉腰、猫步）的左右肩三次贝塞尔曲线分段采样对比，最大裸肤突出值 `maxSkinOverhangPx = -2.15px`（即全姿态下服装肩线恒定高出并严密包覆裸肩至少 `2.15px`）。
- **构建检查**：`vite build` 与 `tsc --noEmit` 均 0 报错通过。

---

## 五、长期防错铁律

1. **绝不手写硬编码肩点**：任何新 `bodiceId` 必须使用 `solveGarmentShoulderAnchors` 提供的 `lShA/rShA` 与 `leftSleeveShoulderToArm` / `halterCollarBase` 宏 helper，不得回退到 `lShX +/- 固定像素` 的直梯形写法。
2. **有立领/抹胸/露肩必配 `contactShadowSvg` 与 `collarBackSvg`**：缺少接触投影或后领内壁会导致立即退化回“2D 贴图感”。
3. **无袖切换必检**：新增成衣即使默认带袖，也必须在 `renderBodiceBlock` 中处理 `isSleeveless` 分支，确保用户在 UI 切换 `无袖露肩款` 时自动呈现修美削肩月牙弧。
