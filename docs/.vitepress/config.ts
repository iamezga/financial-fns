import { defineConfig } from 'vitepress'

export default defineConfig({
	title: 'financial-fns',
	description:
		'Dependency-free financial calculations and documented compatibility for TypeScript',
	base: '/financial-fns/',
	lastUpdated: true,
	lang: 'en-US',

	themeConfig: {
		nav: [
			{ text: 'Guide', link: '/financial-semantics' },
			{ text: 'API', link: '/api-reference' },
			{ text: 'Conventions', link: '/conventions' },
			{ text: 'GitHub', link: 'https://github.com/iamezga/financial-fns' },
		],

		sidebar: [
			{
				text: 'Getting started',
				items: [
					{ text: 'Overview', link: '/' },
					{ text: 'Financial semantics', link: '/financial-semantics' },
					{ text: 'Conventions', link: '/conventions' },
					{ text: 'Migration', link: '/migration' },
				],
			},
			{
				text: 'Reference',
				items: [
					{ text: 'API reference', link: '/api-reference' },
					{ text: 'API contracts', link: '/api-contracts' },
					{ text: 'Error handling', link: '/error-handling' },
					{ text: 'Decimal and money', link: '/decimal-and-money' },
					{ text: 'API stability', link: '/api-stability' },
					{ text: 'Deprecation policy', link: '/deprecation-policy' },
				],
			},
			{
				text: 'Conformance',
				items: [
					{
						text: 'Supported references',
						link: '/conformance-references',
					},
					{ text: 'Comparisons', link: '/comparisons' },
				],
			},
			{
				text: 'Project',
				items: [
					{ text: 'Node.js support', link: '/node-support' },
					{ text: 'Quality and releases', link: '/quality-and-releases' },
				],
			},
		],

		socialLinks: [
			{
				icon: 'github',
				link: 'https://github.com/iamezga/financial-fns',
			},
		],

		search: {
			provider: 'local',
		},
	},
})
