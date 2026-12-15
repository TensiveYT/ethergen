import { BlockDropEntry } from '../../block/interfaces/BlockDropEntry.js'

/* declaration */
/**
 * All of the items mineable blocks drop.
 */
export const BLOCK_DROPS: Record<string, BlockDropEntry> = {
	"minecraft:ancient_debris": {
		"item": "minecraft:ancient_debris",
		"amount": 1,
		"reward": 0,
		"tools": [
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
	"minecraft:coal_ore": {
		"item": "minecraft:coal",
		"amount": 1,
		"reward": [0, 2],
		"tools": [
			"minecraft:wooden_pickaxe",
			"minecraft:stone_pickaxe",
			"minecraft:gold_pickaxe",
			"minecraft:copper_pickaxe",
			"minecraft:iron_pickaxe",
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
	"minecraft:copper_ore": {
		"item": "minecraft:raw_copper",
		"amount": [2, 5],
		"reward": 0,
		"tools": [
			"minecraft:stone_pickaxe",
			"minecraft:gold_pickaxe",
			"minecraft:copper_pickaxe",
			"minecraft:iron_pickaxe",
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
	"minecraft:diamond_ore": {
		"item": "minecraft:diamond",
		"amount": 1,
		"reward": [3, 7],
		"tools": [
			"minecraft:iron_pickaxe",
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
	"minecraft:emerald_ore": {
		"item": "minecraft:emerald",
		"amount": 1,
		"reward": [3, 7],
		"tools": [
			"minecraft:iron_pickaxe",
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
	"minecraft:gold_ore": {
		"item": "minecraft:raw_gold",
		"amount": 1,
		"reward": 0,
		"tools": [
			"minecraft:iron_pickaxe",
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
	"minecraft:iron_ore": {
		"item": "minecraft:raw_iron",
		"amount": 1,
		"reward": 0,
		"tools": [
			"minecraft:stone_pickaxe",
			"minecraft:gold_pickaxe",
			"minecraft:copper_pickaxe",
			"minecraft:iron_pickaxe",
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
	"minecraft:lapis_ore": {
		"item": "minecraft:lapis_lazuli",
		"amount": [4, 9],
		"reward": [2, 5],
		"tools": [
			"minecraft:stone_pickaxe",
			"minecraft:gold_pickaxe",
			"minecraft:copper_pickaxe",
			"minecraft:iron_pickaxe",
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
	"minecraft:oak_log": {
		"item": "minecraft:oak_log",
		"amount": 1,
		"reward": 0
	},
	"minecraft:redstone_ore": {
		"item": "minecraft:redstone",
		"amount": [4, 5],
		"reward": [1, 5],
		"tools": [
			"minecraft:iron_pickaxe",
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
	"minecraft:stone": {
		"item": "minecraft:cobblestone",
		"amount": 1,
		"reward": 0,
		"tools": [
			"minecraft:wooden_pickaxe",
			"minecraft:stone_pickaxe",
			"minecraft:gold_pickaxe",
			"minecraft:copper_pickaxe",
			"minecraft:iron_pickaxe",
			"minecraft:diamond_pickaxe",
			"minecraft:netherite_pickaxe"
		]
	},
}