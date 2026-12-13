export const server = {host:"mashmallow.usga.me", port:18864, discord:"https://discord.gg/Yx52gWcw5B"};
export const roles=['Owner','Developer','Admin','Moderator','Staff','Helper','Streamer'];
export const qualities=['Automatic','Ultra','Balanced','Performance','Low Data'];
export const leaderboardKeys=['top-vote','top-balance','top-kill','top-death','top-claim'];
export const catalog=[
 ['Survival Multiplayer','Build a base, explore new biomes and survive the night with friends.','grass'],
 ['Java & Bedrock','Play in the same world from either edition of Minecraft.','portal'],
 ['Land Claiming','Claim a spot for your base and protect the things you build.','shield'],
 ['PvP Arena','Take friendly rivalries to a designated combat zone.','sword'],
 ['Economy','Earn in-game currency and trade with other players.','coin'],
 ['Custom Cosmetics','Give your character a look of your own.','star'],
 ['Player Shops','Run a shop and trade goods with other players.','chest'],
 ['Rank Progression','Unlock new ranks through play.','star'],
 ['Daily Quests','Take on fresh challenges each day.','book'],
 ['Boss Battles','Team up to defeat powerful bosses.','sword'],
 ['Custom Enchantments','Discover new enchantments for your gear.','book'],
 ['Community Events','Meet other players at server events.','star'],
 ['Active Moderation','Get help from the moderation team.','shield'],
 ['Minecraft 26.3+','Built for the latest 26.3+ Minecraft experience.','star'],
 ['Offline-mode friendly','Offline-mode access is available when enabled in the server configuration.','portal']
];
export const rules=[
 [
 ['Respect everyone','Treat everyone with respect. Bullying, harassment, discrimination, personal attacks and toxic behavior are prohibited.'],
 ['No spamming','Do not flood chat, abuse mentions or spam messages, images, links or other media.'],
 ['No advertising','Get staff permission before promoting another server.'],
 ['No NSFW content','Keep the community family-friendly. Gore, sexual content and disturbing material are prohibited.'],
 ['Respect staff','Follow staff instructions. If you disagree, open a support ticket instead of arguing publicly.'],
 ['No profanity or offensive language','Excessive swearing, offensive remarks, insults, slurs and abusive behavior are prohibited.'],
 ['No real-money trading or unauthorized selling','Do not sell accounts, ranks, items, currency, services or other server assets for real money without official authorization. Permitted in-game trading is separate.']
 ],[
 ['No cheating','Hacked clients, X-ray, Kill Aura, unauthorized automation and unfair modifications result in an instant permanent ban.'],
 ['No griefing or stealing','Do not destroy, damage or steal another player’s property. Claim your land to protect your belongings.'],
 ['PvP in designated zones only','Random killing is prohibited. Fight only in designated arenas.'],
 ['No exploiting','Report bugs and exploits to staff. Using them for personal gain may result in a progress wipe and ban.'],
 ['No lag machines','Intentional chunk bans, lag machines and actions designed to disrupt server performance are bannable.'],
 ['No inappropriate builds','Offensive, discriminatory or NSFW builds, signs and other inappropriate creations will be removed.'],
 ['No bullying','Do not target, intimidate, humiliate, threaten or repeatedly harass other players.'],
 ['No abusive language','Do not insult players with profanity, use offensive usernames, make hateful remarks or engage in toxic chat.'],
 ['No unauthorized selling','Do not conduct unauthorized real-money transactions or sell server-related assets or services.']
 ]
];
export const defaults={welcome:'Your sweetest Minecraft adventure begins here.',quality:'Automatic',fps:45,players:false,ranks:false,maintenance:false,notice:'',features:[0,1,2,3],groups:roles.map(r=>[r.toLowerCase(),r]),bios:[],gallery:[],announcements:[],tutorials:[],descriptions:rules.map(list=>list.map(r=>r[1]))};
export const initial={status:'unavailable',updated:null,version:null,online:null,max:null,uptime:null,java:null,bedrock:null,players:[],staff:[],staffSynced:false,leaderboards:Object.fromEntries(leaderboardKeys.map(key=>[key,[]])),leaderboardsSynced:false,config:defaults};
