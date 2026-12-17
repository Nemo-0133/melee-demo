import type { CollisionWorld, WallProbeResult } from '../world/CollisionWorld';
import type { Player } from '../entities/Player';
import type { Enemy } from '../entities/Enemy';
import type { ExecutionType } from '../data/weapons';

export interface ExecutionContext {
  type: ExecutionType;
  wallNormal: WallProbeResult | null;
  /** 牆面相對於玩家視角的左右方位：-1 = 牆在左側（由右往左砸牆），+1 = 牆在右側（由左往右砸牆），0 = 牆在正後方 */
  wallSide: -1 | 0 | 1;
}

export class ContextResolver {
  /**
   * 依優先級解析 6 種處決情境（含雙向牆面方位判定與部位瞄準）：
   * 1. WALL  : 敵人緊鄰牆壁／柱子／高貨架（自動判定牆在左、右或正後方，切換雙向砸牆演出）
   * 2. TABLE : 敵人緊鄰桌子／長凳／矮掩體（壓桌碎頭）
   * 3. BACK  : 玩家位於敵人背後扇區（砸腿趴地 → 橫掃擊飛）
   * 4. LEG   : 玩家處於滑剷狀態，或準星瞄準敵人腿／腳高度（砸腳趾 → 上挑飛頭）
   * 5. HEAD  : 準星瞄準敵人頭部高度（左劈四肢著地 → 下砸碎頭）
   * 6. FRONT : 正面瞄準胸腔高度（斷腿下跪 → 雙手蓄力下砸頭顱入胸）
   */
  public resolveExecutionContext(
    player: Player,
    enemy: Enemy,
    world: CollisionWorld,
  ): ExecutionContext {
    const wallNormal = world.findWallNormal(enemy.x, enemy.z, 0, 1.95);
    const nearTags = world.getNearbyTags(enemy.x, enemy.z, 1.85);

    if (
      wallNormal &&
      (nearTags.includes('wall') || nearTags.includes('pillar') || nearTags.includes('shelf'))
    ) {
      // 計算牆面位於玩家「朝向敵人視角」的左側還是右側：
      // wallNormal 指向「遠離牆面（進入室內）」，因此 -wallNormal 指向牆面本體
      const dx = enemy.x - player.x;
      const dz = enemy.z - player.z;
      const dLen = Math.hypot(dx, dz) || 1;
      const fwdX = dx / dLen;
      const fwdZ = dz / dLen;
      // 玩家朝敵人視角時的右向量 = (-fwdZ, fwdX)
      const rightX = -fwdZ;
      const rightZ = fwdX;
      const toWallX = -wallNormal.nx;
      const toWallZ = -wallNormal.nz;
      const rightDot = toWallX * rightX + toWallZ * rightZ;

      let wallSide: -1 | 0 | 1 = -1;
      if (Math.abs(rightDot) < 0.28) {
        // 牆在敵人正後方：依玩家略偏方向決定順手砸牆側，避免卡在死角
        wallSide = rightDot >= 0 ? 1 : -1;
      } else {
        wallSide = rightDot > 0 ? 1 : -1;
      }
      return { type: 'WALL', wallNormal, wallSide };
    }

    if (
      nearTags.includes('table') ||
      nearTags.includes('bench') ||
      nearTags.includes('barricade')
    ) {
      return { type: 'TABLE', wallNormal: null, wallSide: 0 };
    }

    // 判斷玩家是否在敵人背後
    const toPlayerX = player.x - enemy.x;
    const toPlayerZ = player.z - enemy.z;
    const dist = Math.hypot(toPlayerX, toPlayerZ);
    if (dist > 0.001) {
      const enemyFx = -Math.sin(enemy.facingYaw);
      const enemyFz = -Math.cos(enemy.facingYaw);
      const dot = (toPlayerX / dist) * enemyFx + (toPlayerZ / dist) * enemyFz;
      if (dot < -0.22) {
        return { type: 'BACK', wallNormal: null, wallSide: 0 };
      }
    }

    // 計算準星落於敵人身體的實際高度
    const eyeY = player.y + player.eyeHeight;
    const clampedPitch = Math.max(-1.2, Math.min(1.2, player.pitch));
    const aimY = eyeY + Math.tan(clampedPitch) * Math.max(0.8, dist);

    if (player.state === 'SLIDE' || aimY <= 0.72) {
      return { type: 'LEG', wallNormal: null, wallSide: 0 };
    }

    if (aimY >= 1.28) {
      return { type: 'HEAD', wallNormal: null, wallSide: 0 };
    }

    return { type: 'FRONT', wallNormal: null, wallSide: 0 };
  }

  public resolveExecution(
    player: Player,
    enemy: Enemy,
    world: CollisionWorld,
  ): ExecutionType {
    return this.resolveExecutionContext(player, enemy, world).type;
  }
}
