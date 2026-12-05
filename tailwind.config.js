/** @type {import('tailwindcss').Config} */
export default {
	content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
	theme: {
		extend: {
			fontFamily: { sans: ['Plus Jakarta Sans', 'Noto Sans Ethiopic', 'sans-serif'] },
			fontSize: { 'tila-body': ['14px', { lineHeight: '1.65' }], 'tila-label': ['13px', { lineHeight: '1.5', fontWeight: '600' }] },
		},
	},
	plugins: [],
}
