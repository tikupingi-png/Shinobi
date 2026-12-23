/* A whole small clan as data (docs/engine.md, tools/smoke-engine.js). It is not part of the game: the test plays it. */
module.exports=E=>E.pack('suzunari',{
clan:{suzunari:{name:'Suzunari',villages:['village_konoha'],mods:{perception:4},text:'They cast bells. Good ears, bad manners at concerts.'}},
person:{
 goro_suzunari:{name:'Goro Suzunari',sex:'m',village:'konoha',clan:'suzunari',born:20,dies:90,role:'Bell caster',text:'Bends iron with his hands and apologises to it.'},
 mai_suzunari:{name:'Mai Suzunari',sex:'f',village:'konoha',clan:'suzunari',born:22,role:'Chūnin',text:'Can tell by the footsteps who has eaten the last dumpling.'}},
bloodline:{long_echo:{name:'Long Echo',clan:'suzunari',text:'Touch a thing and hear what it heard.',stages:['A whisper','A voice','A whole room'],bonus:{dodge:6}}},
technique:{
 ring:{name:'First Ring',rank:'D',use:'attack',clan:'suzunari',power:28,text:'One clear note, straight between the eyes.'},
 hush:{name:'Hush',rank:'C',use:'wall',clan:'suzunari',shield:60,text:'A second in which nothing makes a sound, not even a punch.'},
 old_room:{name:'The Old Room',rank:'B',use:'illusion',clan:'suzunari',blood:'long_echo',power:60,status:{is:'confused',turns:2},text:'You let a wall repeat everything it has ever heard.'}},
path:{bells:{title:'The Way of the Bell',clan:'suzunari',text:'From one note to a whole room.',steps:[
 {t:'One note',x:'You can hit a bell without hitting your thumb.',learn:['ring']},{t:'No note',x:'You can stop a bell with a look.',learn:['hush']},
 {t:'Every note',x:'You hear what the bell heard.',learn:['old_room'],need:'kg.long_echo'}]}},
story:{suzunari_shop:{title:'The Bell Shop',when:'clan.suzunari',w:{G:'goro_suzunari'},chapters:[
 {id:'thumb',t:'Mind Your Thumb',a:[7,60],d:'Goro has a hammer in your size.',b:`
# shop @G
“That’s a bell,” says {G}. “That’s a hammer. That’s your thumb. Two of them should meet.”
> Hit the bell => It sings. {^G} looks at the ceiling for a long time. “Again,” he says. -> end ; learn:ring ; rel:goro_suzunari+6 ; line:thumb=“Two of them should meet,” Goro said, and {S} hit the bell.
> Hit the thumb => “Everybody starts with the thumb,” says {G}, and he fetches the cold water. -> end ; learn:ring ; keep:thumb`},
 {id:'quiet',t:'The Bell That Won’t Stop',a:[9,60],gap:1,d:'It has been ringing since breakfast.',b:`
# yard @G
The big one has been ringing since breakfast. {^G} is lying on it. It isn’t helping. [thumb:“Not with the thumb!” he shouts.|“You try!” he shouts.]
> Lay both hands on it and listen => It stops. So does the street. A dog looks embarrassed. -> end ; learn:hush
> Shout at it => It rings louder. -> yard2
# yard2 @G
“Bells don’t like that,” says {G}. “Aunts neither.”
> Try it with your hands => It stops at once. {^G} asks it since when it has been that simple. -> end ; learn:hush`},
 {id:'wall',t:'What the Wall Said',a:[13,70],when:'kg.long_echo',d:'Goro knocks on a wall, and it answers.',b:`
# wall @G
“This wall is a hundred years old,” says {G}. “It has heard everything. Mostly about soup.”
> Lay your ear on it => Soup. Soup. A wedding. Soup. You let it all out at once, and {G} has to sit down. -> end ; learn:old_room`}]}},
trial:{suzunari_night:{title:'A Night in the Tower',clan:'suzunari',when:'age.10&knows.hush',reward:['standing+10','title:Keeper of the Tower'],scenes:[{t:'A Night in the Tower',d:'One bell, one night, not one sound.',b:`
# tower
They lock you in with the oldest bell. If it rings before sunrise, you have failed. At midnight a moth lands on it.
> Catch the moth => You hold your breath, and the moth. -> dawn / clang ; test:speed|20
> Leave it and hope => The moth thinks about it. -> dawn / clang ; test:perception|25
# dawn
The sun comes up. The door opens. Nobody says anything, and that is the point.
> Bow => The oldest of them bows back, which costs her knees a lot. -> end ; trial:pass ; log:You kept the oldest bell quiet for a night.
# clang
They hear it in the next village.
> Apologise to the bell => It has heard worse. -> end ; trial:fail`}]}},
awakening:{suzunari_echo:{blood:'long_echo',luck:1,scenes:[{id:'cup',t:'Grandmother’s Cup',a:[8,70],d:'It’s only a cup.',b:`
# cup
You pick up a cup from the back of the cupboard, and somebody laughs. The kitchen is empty. The laugh is sixty years old.
> Hold it closer => A girl’s voice says: “If you break it, I’ll tell them it was you.” Then she laughs again. She’s your grandmother. -> end ; awaken:long_echo
> Put it back => The cupboard goes on chatting without you. -> end`}]}},
price:{suzunari_ears:{title:'Tired Ears',type:'body',blood:'long_echo',starts:'Your left ear whistles in the evening. Goro says that this is how it begins.',steps:[
 {after:2,x:'You no longer hear crickets. You hadn’t noticed them leaving.',fx:['happy-3']},{after:6,x:'You turn your head now when somebody speaks on your left.',fx:['wound:a deaf left ear|1|3']}]}},
worldchange:{great_bell:{title:'The Great Bell of Konoha',text:'A bell hangs over the gate of Konoha. {S} cast it.',if:'trial.suzunari_night&age.16',fx:['rep+5','line:bell={S} cast the bell over the gate.'],later:[
 {id:'warns',after:5,x:'The bell over the gate rings by itself, and a raid finds everybody awake.',fx:['rep+5']},
 {id:'crack',after:30,x:'The bell over the gate has a crack. It sounds friendlier now.'}]}},
family:{suzunari_shop:{title:'Goro and Mai',village:'konoha',clan:'suzunari',years:[45,55],father:'goro_suzunari',mother:'mai_suzunari',text:'You grow up over a bell shop. Nobody there has ever slept late.',born:'You were born at noon, with twelve strokes.',chapters:[
 {id:'nap',t:'The Nap',a:[4,9],yr:[49,64],d:'Dad is asleep. The bells aren’t.',b:`
# nap @F
Your father sleeps in a chair between forty bells. Your mother puts a finger to her lips. In her other hand she has a spoon.
> Take the spoon => It’s the best sound of the year. He falls off the chair and then he laughs until he has to lie down again. -> end ; bond:F+4 ; bond:M+4 ; log:You woke your father with a spoon.
> Let him sleep => You sit down next to him. Forty bells and nobody makes a sound. -> end ; bond:F+5 ; log:You guarded your father’s nap.`}]}}
});
