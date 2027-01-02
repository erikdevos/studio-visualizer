// Relative paths, so the build also works in a subfolder such as GitHub Pages.
// Three files instead of one big one: they load side by side, and a browser only fetches again what changed.
export default {
  base: './',
  build: { chunkSizeWarningLimit: 1400, rolldownOptions: { output: { codeSplitting: { groups: [
    { name: 'three', test: /node_modules[\\/]three/ },
    { name: 'furniture', test: /src[\\/]models[\\/](craft|furnish|furniture|plants|things|rugs)\.js/ },
  ] } } } },
};
