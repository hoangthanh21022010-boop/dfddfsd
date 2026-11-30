const common={ adapter:'ws', encoding:'json', tokenQuery:true, loginExtra:{pid:4,subi:true}, pingZone:'Simms', historyCommands:[] };
const game=(key,name,gameId,url,zone,plugin,extra={})=>({...common,key,name,gameId,url,zone,plugin,subscriptions:[{cmd:1950}],snapshotCommands:[1950,202],resultCommands:[907,1956],...extra});
export const games=[
 game('tai-xiu','Tài Xỉu',null,'wss://websocket.azhkthg1.net/wsbinary','MiniGame','taixiuPlugin',{encoding:'msgpack',loginExtra:{},loginUsername:'empty',subscriptions:[{cmd:1005}],snapshotCommands:[1005],resultCommands:[1003,1004]}),
 game('tai-xiu-live','Tài Xỉu Live',305,'wss://ws-taixiu-ls.azhkthg1.com/websocket','Livestream','TaiXiuLivestreamPlugin',{pingZone:'Livestream'}),
 game('sun-phung','Sun Phụng',506,'wss://xgame.azhkthg1.net/sunphung','XGame','SunPhungPlugin',{tokenQuery:false,loginExtra:{pid:4,subi:true,slom:false},pingZone:'XGame'}),
 game('sun-lan','Sun Lân',508,'wss://xgame.azhkthg1.net/qilin','ShakeDisk','QilinPlugin',{tokenQuery:false,loginExtra:{pid:4,subi:true,slom:false}}),
 game('sun-rong','Sun Rồng',501,'wss://xgame.azhkthg1.net/sunrong','XGame','DragonWheelPlugin',{loginExtra:{pid:4,subi:true,slom:false},pingZone:'XGame',resultCommands:[1956,1962]}),
 game('sun-rong-ho','Sun Rồng Hổ',507,'wss://xgame.azhkthg1.net/dragon-tiger','ShakeDisk','DragonTigerPlugin',{loginExtra:{pid:4,subi:true,slom:false}}),
 game('xoc-dia-live','Xóc Đĩa Live',306,'wss://ws-xocdia-ls.azhkthg1.com/websocket','Livestream','ShakeDiskLivestreamPlugin',{pingZone:'Livestream'}),
 game('xoc-dia-tu-linh','Xóc Đĩa Tứ Linh - Hoàng Kim Long',14,'wss://xdtl.azhkthg1.net/websocket','ShakeDisk','SD_HoangKimLongPlugin'),
 game('bau-cua-loc-thu','Bầu Cua Lộc Thú',16,'wss://xdtl.azhkthg1.net/websocket','ShakeDisk','BauCuaPlugin'),
 game('bau-cua','Bầu Cua',12,'wss://wscard.azhkthg1.net/websocket3','Simms','channelPlugin',{subscriptions:[{cmd:307,gid:12,aid:1}],joinRoom:true,snapshotCommands:[202],resultCommands:[1104]}),
 {key:'sun-the-thao',name:'Sun Thể Thao',gameId:300,adapter:'sport',snapshotCommands:[],resultCommands:[]},
 {key:'volta',name:'Volta',gameId:313,adapter:'volta',snapshotCommands:[],resultCommands:[]},
 {key:'voltas',name:'VoltaS',gameId:325,adapter:'voltas',snapshotCommands:[],resultCommands:[]},
 {key:'da-ga',name:'Đá Gà',gameId:326,adapter:'cockfight',snapshotCommands:[],resultCommands:[]},
 {key:'sicbo-md5',name:'Sicbo MD5 / Tài Phú',gameId:407,adapter:'sicbo',snapshotCommands:[],resultCommands:[]}
];
export function selectGames(keys='all') { const selected=keys==='all'?games:keys.split(',').map(key=>games.find(game=>game.key===key));if(selected.some(game=>!game))throw new Error('Unknown game key. Run npm run games.');return selected; }
