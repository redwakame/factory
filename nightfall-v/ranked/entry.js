import {mount} from '../../nightfall-expeditions/portal.js'
import {render} from './play.js'

export const meta={
  "volume": 5,
  "edition": "V",
  "name": [
    "長明宮",
    "The Everlit Palace"
  ],
  "art": "palace.webp",
  "story": [
    "大雪前夜，有人熄了長明燈。通過十二個值房，趕在封宮前重新掌燈。",
    "On the eve of the great snow, someone put out the Everlit Flame. Pass through twelve chambers and light it again before the palace gates close."
  ]
}
mount(meta,render)
