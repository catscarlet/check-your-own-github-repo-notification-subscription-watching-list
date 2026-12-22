const {defineConfig} = require('vite');
const Vue = require('@vitejs/plugin-vue').default;
const vuetifyPluginModule = require('vuetify-vite-plugin');
const vuetifyPlugin = vuetifyPluginModule.default;
const {transformAssetUrls} = vuetifyPluginModule;

module.exports = defineConfig({
    plugins: [
        Vue({
            template: {transformAssetUrls},
        }),
        vuetifyPlugin({
            autoImport: true,
        }),
    ],
    define: {'process.env': {}},
    server: {
        host: '0.0.0.0',
        port: 5173,
        allowedHosts: true,
    },
});
