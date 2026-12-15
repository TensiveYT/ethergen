/* import: minecraft/classes */
import { CustomCommandOrigin } from '@minecraft/server'

/* import: minecraft/interfaces */
import { CustomCommandParameter, CustomCommandResult } from '@minecraft/server'

/* import: minecraft/enumerators */
import { CommandPermissionLevel } from '@minecraft/server'

/* declaration */
export interface SimpleCommand {
	name: string
	description: string
	permission: CommandPermissionLevel
	params: {
		optional?: CustomCommandParameter[],
		required?: CustomCommandParameter[]
	}
	function: (origin: CustomCommandOrigin, ...args: any[]) => CustomCommandResult
}