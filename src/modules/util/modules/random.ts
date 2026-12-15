/* code */
export const random = {
	/**
	 * (vibecoded) Pick an entry randomly based on weights of said entries.
	 * @param entries The entries to choose from.
	 */
	pickWeighted<T>(entries: [T, number][]): T {
		const total = entries.reduce((sum, [, weight]) => sum + weight, 0)

		if (entries.length === 0 || entries.some(([, w]) => w < 0) || total <= 0) {
			throw new Error('Provide entries with non-negative weights and a positive total.')
		}

		let roll = Math.random() * total

		for (const [value, weight] of entries) {
			roll -= weight
			if (roll < 0) return value
		}

		return entries[entries.length - 1][0]
	},

	/**
	 * Choose a random number between two numbers.
	 * @param a The first number.
	 * @param b The second number.
	 */
	randomBetween(a: number, b: number) {
		return a + (b - a) * Math.random()
	},

	/**
	 * Pick a random number between an array of two numbers if the parameter passed is an array,
	 * @param input The input of either a single number, or an array of two.
	 */
	numberRange(input: number | [number, number]): number {
		return Array.isArray(input) ? Math.round(random.randomBetween(input[0], input[1])) : input
	}
}