const {parse, compileScript} = require('@vue/compiler-sfc');
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');

esbuild.build({
  stdin: {
    contents: "import {createApp} from 'vue';import Page from './AnketaPage.vue';createApp(Page).mount('#app')",
    resolveDir: __dirname
  },
  plugins: [{
    name: 'vue-sfc',
    setup(build) {
      build.onLoad({filter: /\.vue$/}, ({path: filename}) => {
        const {descriptor, errors} = parse(fs.readFileSync(filename,'utf8'), {filename});
        if (errors.length) throw errors[0];
        const id = path.basename(filename,'.vue');
        return {contents: compileScript(descriptor,{id,inlineTemplate:true}).content, loader:'ts'};
      });
    }
  }],
  define: {
    'process.env.NODE_ENV':'"production"',
    __VUE_OPTIONS_API__:'false',
    __VUE_PROD_DEVTOOLS__:'false',
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__:'false'
  },
  bundle:true, minify:true, outfile:'opros/preview.js'
}).catch(() => { process.exitCode=1; });

