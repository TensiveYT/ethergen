/* import: minecraft */
import { system } from '@minecraft/server'

/* import: modules/player-wrapper */
import { playerWrapper } from './player-wrapper/player-wrapper.js'

/* import: modules/shop */
import * as shop from './shop/shop.js'

/* import: modules/commands */
import * as commands from './commands/commands.js'

/* code */
// shop code
{
	// `system.run(...)` is used due to restricted execution
	system.run(() =>
		// update the shop's stocks
		shop.retrieveStocks()
	)
}

// commands code
{
	// initialize all commands
	commands.initialize()
}

// export all of the stuff into one big object
export {
	playerWrapper,
	shop,
	commands
}