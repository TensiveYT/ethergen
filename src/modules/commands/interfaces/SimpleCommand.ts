/* import: minecraft/classes */
import { CustomCommandOrigin } from '@minecraft/server'

/* import: minecraft/interfaces */
import { CustomCommandParameter, CustomCommandResult } from '@minecraft/server'

/* import: minecraft/enumerators */
import { CommandPermissionLevel } from '@minecraft/server'

/* declaration */
/**
 * A simple custom command.
 */
export interface SimpleCommand {
	/**
	 * The name of this command.
	 */
	name: string
	/**
	 * The description of this command.
	 */
	description: string
	/**
	 * The permission level this command requires.
	 */
	permission: CommandPermissionLevel
	/**
	 * parameters for this command.
	 */
	params: {
		/**
		 * Optional parameters for this command,
		 */
		optional?: CustomCommandParameter[]
		/**
		 * Required parameters for this command.
		 */
		required?: CustomCommandParameter[]
	}
	/**
	 * The code that this command will run.
	 * @param origin The origin of this command request.
	 * @param args The arguments passed into the command.
	 */
	function: (origin: CustomCommandOrigin, ...args: any[]) => CustomCommandResult
}