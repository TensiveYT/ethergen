await Bun.build({
	entrypoints: ['./src/_ncb/index.ts'],
	outdir: './scripts/EtherGen/',
	external: [
		'@minecraft/server',
		'@minecraft/server-ui'
	],
	minify: true
})

export {}