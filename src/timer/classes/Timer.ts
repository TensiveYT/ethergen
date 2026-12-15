/* code */
export class Timer {
	/* properties */
	/**
	 * The current value of the timer.
	 */
	value: number

	/**
	 * The default value of the timer, which is used to reset the timer.
	 */
	defaultValue: number

	/* constructor */
	/**
	 * A timer class that is used to spawn timers, and play delayed events.
	 * @param value The starting value of the timer.
	 */
	constructor(value: number) {
		// assign class properties
		this.value    = value
		this.defaultValue = value
		this.onFinish = null
	}

	/**
	 * Set the timer's value to a specified number.
	 * @param value The value to set the timer to.
	 */
	set(value: number) {
		this.value = value
	}

	/**
	 * Reset the timer to its default value.
	 */
	reset() {
		this.value = this.defaultValue
	}

	/**
	 * Tick the timer down by `1`.
	 */
	tick() {
		// decrement the timer value
		this.value--

		// if the timer has finished…
		if (this.value <= 0)
			// call `.onFinish()` if it exists
			this.onFinish?.()
	}

	/* callbacks */
	/**
	 * Fires whenever `value` reaches `0` via `.tick()`.
	 */
	onFinish: (() => void) | null
}