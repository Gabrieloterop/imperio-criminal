import {defineConfig} from 'vite'
export default defineConfig({base:'./',build:{target:'chrome100',lib:{entry:'v3/ciudad.ts',name:'VesperMapa',formats:['iife'],fileName:()=> 'isometria.js'},rollupOptions:{external:['phaser'],output:{globals:{phaser:'Phaser'}}}}})
