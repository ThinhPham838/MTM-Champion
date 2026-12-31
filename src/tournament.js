import { groups, groupMatches, knockout, squads } from './data.js'
import { allMatches } from './matches.js'
import { discipline as judge } from './bans.js'

// Thứ tự trong squads cũng là thứ tự áo treo trong ảnh phòng thay đồ.
export const teams = Object.keys(squads)
export const matches = allMatches(groups, groupMatches, knockout)
export const discipline = judge(matches, teams)
