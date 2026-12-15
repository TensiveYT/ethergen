/* import: modules */
import * as server from '@minecraft/server'
import { EtherGen } from '../index.js'

/* code */
/* Initialize NCB addon. */
if (EtherGen.worldEvents?.after)
    for (let listener in EtherGen.worldEvents.after) {
        server.world.afterEvents[listener as (keyof server.WorldAfterEvents)].subscribe(e => (EtherGen.worldEvents.after as any)[listener](e))
    }
if (EtherGen.worldEvents?.before)
    for (let listener in EtherGen.worldEvents.before) {
        server.world.beforeEvents[listener as (keyof server.WorldBeforeEvents)].subscribe(e => (EtherGen.worldEvents.before as any)[listener](e))
    }
if (EtherGen.systemEvents?.after)
    for (let listener in EtherGen.systemEvents.after) {
        server.system.afterEvents[listener as (keyof server.SystemAfterEvents)].subscribe(e => (EtherGen.systemEvents.after as any)[listener](e))
    }
if (EtherGen.systemEvents?.before)
    for (let listener in EtherGen.systemEvents.before) {
        server.system.beforeEvents[listener as (keyof server.SystemBeforeEvents)].subscribe(e => (EtherGen.systemEvents.before as any)[listener](e))
    }
server.world.afterEvents.worldLoad.subscribe(() => {
    EtherGen.onInit?.()
    server.system.runInterval(() => EtherGen.onTick?.(), 1)
})