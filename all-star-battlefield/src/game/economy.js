export const ECONOMY=Object.freeze({baseIncome:5,maxInterest:5,rerollCost:2,xpPurchaseCost:4,xpPerPurchase:4,maxLevel:9});
export function interestIncome(gold){return Math.min(ECONOMY.maxInterest,Math.floor(Math.max(0,gold)/10));}
export function streakIncome(streak){if(streak<2)return 0;if(streak<=4)return 1;if(streak===5)return 2;return 3;}
export function roundIncome(gold,streak){const interest=interestIncome(gold),streakBonus=streakIncome(streak);return {base:ECONOMY.baseIncome,interest,streakBonus,total:ECONOMY.baseIncome+interest+streakBonus};}
export function xpNeededForLevel(level){return level>=ECONOMY.maxLevel?0:6+(level-3)*2;}
export function sellPrice(unit){return Math.max(1,unit.cost*unit.stars-(unit.stars>1?1:0));}
