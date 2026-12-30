import one from './_bon.mjs'
import two from './_nam.mjs'
import three from './_sau.mjs'
import labs from './_moc.mjs'
export default [one,two,three].map((xs,i)=>[...xs,[labs[i]]])
