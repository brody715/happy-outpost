# Happy Outpost（快乐据点）MVP 实现文档（给 Claude Code）

> 目标：用前端技术栈（Vite + TS + Phaser 3）实现一个**可联机可玩**的最小版本。
> 重点：文档中的英文名用于 **class / file / variable / enum** 命名，保持一致。

---

## 0. Project Identity（命名统一）

* Game Title（显示名）: **Happy Outpost**
* Chinese Title: **快乐据点**
* Code Namespace（建议）: `happy_outpost` / `HappyOutpost`
* Repo name: `happy-outpost`
* Core term mapping（核心术语对照）

  * Chunk（地图块/关卡块）= `Chunk`
  * 据点 = `Outpost`
  * 波次 = `Wave`
  * 放置物 = `Placeable`
  * 炮塔 = `Turret`
  * 宠物 = `Pet`
  * 宠物蛋（MVP不做）= `PetEgg` (reserved)
  * 房主 = `Host`
  * 房间 = `Room`
  * 复活 = `Respawn`

---

## 1. MVP Scope（范围）

### Must Have（必须有）

1. 2–4 人联机（Host authoritative，房主权威）
2. 1 个 Chunk（单场景即可），包含 1 个 Outpost
3. Wave 系统：5 波怪（最后一波爆发）
4. Player：移动 + 自动攻击
5. Enemy：1 种怪（追玩家）
6. Death/Respawn 规则：

   * 只要场上还有 1 名玩家存活，死亡玩家 **5 秒后自动在 Outpost 复活**
   * 全员死亡：Chunk 重置（回到本 Chunk 的初始状态即可，MVP 不做“上一个 Chunk”）
7. Placeables：

   * 1 个 Turret（可放置在 Outpost 范围内）
   * 1 个 Pet（开局直接给，跟随并自动攻击）
8. UI：HP、Wave、Respawn 倒计时、Chunk 状态提示

### Must NOT Have（明确不做，防止膨胀）

* 多种 Chunk / 真无限地图
* 孵化 PetEgg
* 多武器/词条/商店
* 永久养成、复杂数值系统
* 匹配、排行榜

---

## 2. Core Gameplay Loop（核心循环）

1. Enter Chunk → `ChunkScene` 初始化
2. Start waves → `WaveSystem` 生成敌人
3. After Wave 3 cleared → `Outpost` 激活（Activated）
4. 玩家在 Outpost 范围可放置 `Turret`
5. Waves 4–5（强度提升）→ 清完 Wave 5 即 `ChunkCleared`
6. 死亡处理：

   * 只要 `alivePlayers > 0`：死者进入 `respawnTimer`
   * 若 `alivePlayers == 0`：触发 `ChunkFailed`，重置本局（重置波次、敌人、玩家状态）

---

## 3. Scene & Systems（Phaser 架构建议）

### Scenes（场景）

* `ChunkScene`（唯一场景，MVP）

### Systems（系统模块）

* `WaveSystem`：管理波次、刷怪、推进
* `CombatSystem`：子弹生成/命中结算（可简化到实体内部）
* `RespawnSystem`：死亡、复活倒计时、全灭判定
* `OutpostSystem`：Outpost 区域、激活、放置规则
* `NetSystem`：联机消息收发（Host 权威）

---

## 4. Entities（实体定义）

### 4.1 Player（玩家）

**Class**: `Player`
**Key fields**

* `playerId: string`
* `isHost: boolean`
* `hp: number`
* `maxHp: number`
* `isAlive: boolean`
* `moveSpeed: number`
* `fireCooldownMs: number`
* `lastFireAtMs: number`
* `respawnRemainingMs: number` (client UI friendly)

**Key methods**

* `takeDamage(amount: number)`
* `die()`
* `respawn(at: Phaser.Math.Vector2)`
* `updateInput(dtMs: number)`
* `tryAutoFire(nowMs: number)`

### 4.2 Enemy（敌人）

**Class**: `Enemy`
**Fields**

* `enemyId: string`
* `hp: number`
* `damageOnTouch: number`
* `moveSpeed: number`
* `targetPlayerId?: string`

**Methods**

* `setTarget(player: Player)`
* `takeDamage(amount: number)`
* `die()`

### 4.3 Projectile（子弹）

**Class**: `Projectile`
**Fields**

* `ownerType: 'player' | 'turret' | 'pet'`
* `ownerId: string`
* `damage: number`
* `velocity: Phaser.Math.Vector2`
* `lifeMs: number`

### 4.4 Outpost（据点）

**Class**: `Outpost`
**Fields**

* `state: OutpostState` (`Locked` | `Activated`)
* `center: Phaser.Math.Vector2`
* `radius: number` (placeable allowed area)
* `respawnPoint: Phaser.Math.Vector2`

**Methods**

* `activate()`
* `contains(point: Phaser.Math.Vector2): boolean`

**Enum**

```ts
enum OutpostState { Locked = 'Locked', Activated = 'Activated' }
```

### 4.5 Turret（炮塔，Placeable）

**Class**: `Turret`
**Fields**

* `turretId: string`
* `hp: number`
* `fireCooldownMs: number`
* `lastFireAtMs: number`
* `damage: number`
* `range: number`

**Methods**

* `tryFire(nowMs: number, enemies: Enemy[])`

### 4.6 Pet（宠物）

**Class**: `Pet`
**Fields**

* `petId: string`
* `ownerPlayerId: string`
* `followDistance: number`
* `fireCooldownMs: number`
* `damage: number`
* `range: number`

**Methods**

* `follow(owner: Player, dtMs: number)`
* `tryFire(nowMs: number, enemies: Enemy[])`

---

## 5. Wave System（波次系统）

**Class**: `WaveSystem`
**Fields**

* `waveIndex: number` (1..5)
* `waveState: WaveState` (`Idle` | `Spawning` | `InProgress` | `Cleared`)
* `enemiesRemaining: number`
* `spawnSchedule: WaveConfig[]`

**Enum**

```ts
enum WaveState { Idle='Idle', Spawning='Spawning', InProgress='InProgress', Cleared='Cleared' }
```

**WaveConfig（建议结构）**

```ts
type WaveConfig = {
  wave: number
  enemyCount: number
  spawnIntervalMs: number
  enemyHp: number
  enemySpeed: number
}
```

**MVP 推荐波次参数（可直接用）**

* Wave1: 8 enemies, interval 500ms
* Wave2: 12 enemies, interval 450ms
* Wave3: 16 enemies, interval 400ms → cleared 后激活 Outpost
* Wave4: 22 enemies, interval 320ms
* Wave5: 35 enemies, interval 220ms（爆发）

---

## 6. Death & Respawn Rules（死亡与复活）

**Class**: `RespawnSystem`
**Fields**

* `respawnDelayMs = 5000`
* `alivePlayerCount: number`

**Rules**

1. `Player.hp <= 0` → `Player.isAlive=false`，开始倒计时
2. 若 `alivePlayerCount > 0`：

   * 倒计时结束 → `respawn(outpost.respawnPoint)`
3. 若 `alivePlayerCount == 0`：

   * `ChunkFailed`：

     * 清空敌人、清空子弹
     * 玩家全部复活并回满血
     * 波次重置到 Wave1
     * Outpost 状态重置为 `Locked`

---

## 7. Placement Rules（放置规则）

**Class**: `OutpostSystem`

* Only allow placeables when:

  * `outpost.state === Activated`
  * placement position within `outpost.radius`
* MVP 放置操作（建议）：

  * 点击/触摸屏幕放 Turret
  * 限制数量：`maxTurrets = 2`（全队共享或每人 1 个都可，MVP 选简单：全队共享）

**Suggested fields**

* `maxTurrets: number`
* `turrets: Map<string, Turret>`

---

## 8. Networking（联机：Host authoritative）

### Topology

* 房主（Host）负责：`WaveSystem`, `Enemy spawn`, `Damage resolution`, `Outpost activate`, `Respawn`, `Chunk reset`
* 客户端（Client）负责：输入上报、渲染、预测可选（MVP 不做预测）

### Transport

* WebSocket（建议），或 WebRTC DataChannel（后续）
* MVP 推荐：WebSocket + 简单 JSON 消息

### Net Messages（消息类型命名统一）

**Enum**

```ts
type NetMsg =
  | ClientInputMsg
  | PlaceTurretMsg
  | StateSnapshotMsg
  | SpawnEnemyMsg
  | DespawnEnemyMsg
  | WaveUpdateMsg
  | OutpostUpdateMsg
  | PlayerHpMsg
  | PlayerDeathMsg
  | PlayerRespawnMsg
  | ChunkResetMsg
```

**Client → Host**

* `ClientInputMsg`

  * `type: 'client_input'`
  * `playerId`
  * `seq`
  * `moveX: -1|0|1`
  * `jump: boolean` (optional)
  * `aimX, aimY` (optional, if you want manual aim later)
* `PlaceTurretMsg`

  * `type: 'place_turret'`
  * `playerId`
  * `x, y`

**Host → Clients**

* `StateSnapshotMsg`（MVP 可每 50–100ms 广播）

  * `type: 'state_snapshot'`
  * `tick`
  * `players: {id,x,y,hp,isAlive,respawnRemainingMs}[]`
  * `enemies: {id,x,y,hp}[]`
  * `projectiles: {id,x,y,vx,vy,ownerType,ownerId}[]` (可选，MVP 也可客户端本地生成弹道；建议先同步最少：只同步敌人/玩家)
* `WaveUpdateMsg`

  * `type: 'wave_update'`
  * `waveIndex`
  * `waveState`
  * `enemiesRemaining`
* `OutpostUpdateMsg`

  * `type: 'outpost_update'`
  * `state`
* `ChunkResetMsg`

  * `type: 'chunk_reset'`

**MVP 同步最少集（建议）**

* 玩家位置/生死/HP
* 敌人生成与位置（或快照）
* waveIndex / enemiesRemaining
* outpost.state
* chunk_reset

---

## 9. UI Elements（UI 要素命名）

* `HpBar`（玩家血条）
* `WaveLabel`（波次）
* `RespawnTimerLabel`（复活倒计时）
* `ChunkStatusLabel`（状态：Running / Cleared / Failed）

推荐状态枚举：

```ts
enum ChunkStatus { Running='Running', Cleared='Cleared', Failed='Failed' }
```

---

## 10. File/Folder Layout（建议目录，方便 Claude 生成）

```text
src/
  main.ts
  game.ts
  scenes/
    ChunkScene.ts
  net/
    NetSystem.ts
    messages.ts
  systems/
    WaveSystem.ts
    RespawnSystem.ts
    OutpostSystem.ts
  entities/
    Player.ts
    Enemy.ts
    Turret.ts
    Pet.ts
    Projectile.ts
    Outpost.ts
  ui/
    Hud.ts
  shared/
    constants.ts
    types.ts
```

---

## 11. Implementation Order（实现顺序，Claude 可按此拆任务）

1. 单机：`ChunkScene` + Player 移动 + Enemy 追踪
2. 单机：`WaveSystem`（刷怪、推进、清波）
3. 单机：`Outpost`（Wave3 后 activate；范围显示可用圆）
4. 单机：`Turret` 放置 + 自动攻击
5. 单机：`RespawnSystem`（复活倒计时、全灭重置）
6. 单机：`Pet` 跟随 + 自动攻击
7. 联机：`NetSystem`（Host 权威），先做“快照同步”
8. UI：HUD（HP/Wave/Respawn/Status）

---

## 12. Acceptance Tests（验收用例）

1. 两人连入同一房间，能看到彼此移动
2. Wave 1–5 正常推进，Wave3 后 Outpost 激活
3. 激活后能放置 Turret，Turret 能打怪
4. 任意玩家死亡后 5 秒复活（只要还有人活着）
5. 全员死亡触发 ChunkReset（波次归 1、Outpost 锁定、玩家满血复活）
6. Wave5 清完显示 `ChunkCleared`（可停在结算界面即可）
