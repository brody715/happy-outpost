import { PLAYER_XP_PER_LEVEL, PET_XP_PER_LEVEL } from '../shared/constants';

export class UpgradeSystem {
  // Track XP for each player
  private playerXp: Map<string, number> = new Map();
  private playerLevels: Map<string, number> = new Map();

  private petXp: Map<string, number> = new Map();
  private petLevels: Map<string, number> = new Map();

  awardPlayerXp(playerId: string, amount: number): { leveledUp: boolean; newLevel: number } {
    const currentXp = this.playerXp.get(playerId) || 0;
    let level = this.playerLevels.get(playerId) || 1;
    let xpToNext = PLAYER_XP_PER_LEVEL * Math.pow(1.2, level - 1);

    let newXp = currentXp + amount;
    let leveledUp = false;

    while (newXp >= xpToNext) {
      newXp -= xpToNext;
      level++;
      xpToNext = PLAYER_XP_PER_LEVEL * Math.pow(1.2, level - 1);
      leveledUp = true;
    }

    this.playerXp.set(playerId, newXp);
    this.playerLevels.set(playerId, level);

    return { leveledUp, newLevel: level };
  }

  awardPetXp(petId: string, amount: number): { leveledUp: boolean; newLevel: number } {
    const currentXp = this.petXp.get(petId) || 0;
    let level = this.petLevels.get(petId) || 1;
    let xpToNext = PET_XP_PER_LEVEL * Math.pow(1.2, level - 1);

    let newXp = currentXp + amount;
    let leveledUp = false;

    while (newXp >= xpToNext) {
      newXp -= xpToNext;
      level++;
      xpToNext = PET_XP_PER_LEVEL * Math.pow(1.2, level - 1);
      leveledUp = true;
    }

    this.petXp.set(petId, newXp);
    this.petLevels.set(petId, level);

    return { leveledUp, newLevel: level };
  }

  getPlayerLevel(playerId: string): number {
    return this.playerLevels.get(playerId) || 1;
  }

  getPlayerXp(playerId: string): number {
    return this.playerXp.get(playerId) || 0;
  }

  getPlayerXpToNext(playerId: string): number {
    const level = this.getPlayerLevel(playerId);
    return PLAYER_XP_PER_LEVEL * Math.pow(1.2, level - 1);
  }

  getPetLevel(petId: string): number {
    return this.petLevels.get(petId) || 1;
  }

  getPetXp(petId: string): number {
    return this.petXp.get(petId) || 0;
  }

  getPetXpToNext(petId: string): number {
    const level = this.getPetLevel(petId);
    return PET_XP_PER_LEVEL * Math.pow(1.2, level - 1);
  }

  reset(): void {
    this.playerXp.clear();
    this.playerLevels.clear();
    this.petXp.clear();
    this.petLevels.clear();
  }
}
