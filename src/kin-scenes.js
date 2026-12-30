/* Conversations with your own family, for people who aren't from the series: partner, mother, father, brothers and sisters, twins, a grown-up child.
   Every one of them wants something for themselves. The second scene comes at least two years later and depends on what you said.
   family-life.js owns visits, promises and who's there; this only adds scenes to familyScenes(). Ids carry the person, so two children don't share one story. */
(function(){
  'use strict';
  var base=familyScenes;
  familyScenes=function(X){
    var out=base.apply(this,arguments),s=X.S,y=X.year;
    if(!s||y<12)return out; // before the village has settled down, families have other worries (family-scenes.js)
    function id(f){return Growth.key(f);}
    function ok(f){return !!(f&&id(f)&&f.alive!==false&&X.kin(id(f))&&X.up(id(f))&&!X.dead(id(f)));}
    function nm(f){return f.name.split(' ')[0];}
    function own(f){return ok(f)&&!f.charId;}
    function ch(keep,label,result,more){return Object.assign({keep:keep,label:label,result:result},more);}
    function past(k,n){var d=s.household&&s.household.done&&s.household.done[k];return d!=null&&y-d>=(n||2);}
    function scene(key,f,title,text,L){key='k.'+key+'.'+id(f);if(!X.done(key))out.push({id:key,actor:id(f),title:title,text:text,choices:L.filter(Boolean)});}
    function K(f,w){return 'k.'+w+'.'+id(f);}
    function soon(text,repair){return {promise:{task:'visit',text:text,repair:repair}};}

    /* ---- the house of Fugaku and Mikoto: one evening that only this child has ---- */
    var I=X.kin('char_itachi_uchiha'),A=X.kin('char_sasuke_uchiha'),F=X.kin('char_fugaku_uchiha');
    if(X.role==='itachiTwin'&&y>=66&&y<=69&&ok(I))scene('coat',I,'One coat','Itachi’s sitting on your bed. He’s wearing your coat. It fits him exactly, of course.\n\n“They sent for me for tomorrow,” he says. “If you went instead, they wouldn’t notice until you laughed.” It’s meant to be a joke. He’s doing up the buttons, and undoing them, and doing them up again. “We did it at the Academy. For the maths.”',[
      ch('uCoatGo','“Give me the other coat. I’ll go.”','You get as far as the bridge. There he’s standing in the road, out of breath, in his socks. “No,” says Itachi. “I only wanted to know if you would.” The two of you go home in the wrong coats, and nobody at breakfast notices.'),
      ch('uCoatAsk','“What’s tomorrow?”','He looks at the door first. Then he draws it on the blanket with his finger: a gate, a wall, a window. He wipes it off after every line. Now there are two people who know it. He sleeps in your room that night, back to back, as you used to.',{support:true}),
      ch('uCoatLaugh','Show him how he laughs.','You do it with your chin and your left eye. He says that he doesn’t do that. Then he does it. Your mother knocks on the wall, and for a moment it’s just the two of you, being too loud.')]);
    if(X.role==='sasukeTwin'&&y>=67&&y<=68&&ok(A))scene('tooth',A,'The first tooth','Sasuke’s lost a tooth. The first one, and before you. He’s wrapped it up in a leaf and he’s carrying it round the house.\n\nBut now he’s standing by your bed in the middle of the night. “We can say it was both of ours,” he whispers. “If you want.” He’s holding it out to you. “Then nobody’s first.”',[
      ch('uToothBoth','Bury it together, by the wall.','You dig with a spoon. Sasuke makes a speech. It’s for a tooth and it lasts quite a while. Four days later you lose yours, at the very same place, and he’s prouder of it than of his own.'),
      ch('uToothHis','“No. You’re first. I’ll be first at something else.”','“At what?” asks Sasuke at once. You think about it for so long that he climbs in under the blanket. By the morning you’ve agreed on it: you’re going to be the first one to see the sea. You’ve got a witness.',{support:true}),
      ch('uToothPull','“Pull one of mine out.”','He tries it with a thread and the door handle. It’s the wrong tooth, and it stays in, and the door handle doesn’t. Your father stands in the hall in his night things with the handle in his hand, and asks nothing at all.')]);
    if(X.role==='oldest'&&y>=66&&y<=69&&ok(F))scene('seat',F,'The seat on the right','There’s a place on the right of your father at the clan meetings. You’ve been sitting there ever since you could sit still. This evening somebody’s put a second cushion beside it.\n\n“For Itachi,” says Fugaku. He straightens it. It was already straight. “The elders think… There’s talent, and there’s being the eldest. I’ve been asked to compare the two.” He isn’t looking at you.',[
      ch('uSeatOne','“What do YOU think?”','Nobody asks him that, one can see it. “I think that he’s still a child when he’s holding a cup,” says your father at last, “and that you’re the one who notices.” He takes the second cushion away again. He’ll have to explain that, tomorrow, to nine old men.'),
      ch('uSeatShare','Push the two cushions together.','At the meeting Itachi’s sitting so close to you that you can feel when he stops breathing. That’s each time they talk about the village. You put your hand on his sleeve. None of the elders sees it. Your father does.',{support:true}),
      ch('uSeatLeave','“Then he can have it.” Get up.','He lets you go as far as the door. “I was the second son,” he says then. “I got the seat because my brother left the room.” It’s the first time you’ve heard that there was a brother. You sit down again.')]);

    if(X.age<8)return out;

    /* ---- partner: a post at the other end of the country ---- */
    var p=s.partner;
    if(ok(p)&&X.age>=18&&(p.age||0)>=18){
      scene('post',p,'Half a year',nm(p)+'’s put a letter under the salt, so that you’d have to find it. It’s an offer: a post at the coast, half a year, something that '+nm(p)+'’s been working towards for a long time.\n\n“I haven’t said yes,” says '+nm(p)+'. “I haven’t said no either. That’s why it’s under the salt.”',[
        ch(K(p,'go'),'“Go. I’ll learn to cook.”','You don’t learn to cook. But every ten days there’s a letter, with sand in it, and you’ve never known anybody who can be so happy about a lighthouse.'),
        ch(K(p,'come'),'“I’ll come along for the first week.”','The first week lasts nine days. You carry a table up four flights of stairs. When you leave, '+nm(p)+'’s leaning out of the window up there, and it already looks like somebody’s window.',{support:true}),
        ch(K(p,'stay'),'“Please don’t.”',nm(p)+' takes the letter out from under the salt and folds it up small. “All right,” says '+nm(p)+'. It really is all right. It’s only that the letter isn’t thrown away.')]);
      if(past('k.post.'+id(p)))scene('post2',p,'The letter with the salt on it',
        X.has(K(p,'stay'))?'You’re looking for a needle, and in the sewing box you find the letter. It’s been unfolded so often that it’s coming apart at the creases.\n\n'+nm(p)+'’s standing in the door. “I only look at it sometimes,” says '+nm(p)+'.':
        'The people from the coast are here on a visit, five of them, and they’re all talking at once. They’re telling stories about '+nm(p)+' that you’ve never heard. In one of them '+nm(p)+' climbs out of a window.\n\n“You never told me that,” you say. – “You never asked about the window,” says '+nm(p)+'.',[
        X.has(K(p,'stay'))&&ch(K(p,'write'),'“Write to them. Ask if it’s still free.”','It isn’t still free. But there’s another one, further north, for next year. '+nm(p)+' reads the answer three times and then puts it under the salt, and laughs.',{support:true}),
        X.has(K(p,'stay'))&&ch(K(p,'sorry'),'“I was afraid you wouldn’t come back.”','“I know,” says '+nm(p)+'. “I’d have liked you to say it then.” You sit there with the sewing box between you. It’s late when one of you remembers the needle.'),
        !X.has(K(p,'stay'))&&ch(K(p,'window'),'“Tell me about the window.”','It’s a long story, and there’s a goat in it. All five of them help to tell it. By the end you’re crying with laughter, and you’ve married somebody you didn’t completely know.'),
        !X.has(K(p,'stay'))&&ch(K(p,'five'),'Ask the five of them to stay to supper','There are six bowls. You eat out of the pan. On the way out one of them whispers to you that '+nm(p)+' talked about you so much that they’d had to introduce a fine for it.')]);
      scene('soon',p,'Soon','There’s a row of little marks on the inside of the cupboard door. You take them for something to do with the flour.\n\n“That’s how often you’ve said ‘soon’,” says '+nm(p)+'. “Since the New Year.” There are thirty-one. '+nm(p)+' isn’t cross. That’s what makes it worse.',[
        ch(K(p,'day'),'Name a day, and write it under the marks.','You write the day on the wood. '+nm(p)+' looks at it. “That’s in ink,” says '+nm(p)+'.',soon('Keep the day you wrote inside the cupboard door.','There’s a day written inside the cupboard door. Come home on it.')),
        ch(K(p,'now'),'“Now.” Take off your shoes.','The mission report’s lying in the hall till the next day, and your captain’s got something to say about that. You can’t remember what. You remember that it rained, and that there were pancakes.'),
        ch(K(p,'true'),'“I don’t know if it’ll get any less.”','“Thank you,” says '+nm(p)+' after a while. The two of you talk about how to live like that. It’s not a nice evening. It’s a good one. Next morning somebody’s washed off the marks.',{support:true})]);
    }
    (s.family||[]).forEach(function(f){
      if(!own(f))return;var n=nm(f);
      /* ---- mother: back on the roster ---- */
      if(/^mother$/i.test(f.role||'')&&X.age>=10&&(f.age||0)<62){
        scene('duty',f,'The old kit','Your mother’s standing in the yard, throwing knives at the washing post. All of them hit. She doesn’t notice you until she’s pulled them out again.\n\n“I stopped when you came,” says '+n+'. “I said for a year.” She counts something on her fingers. “Well. They’ve asked me whether I’d like to come back.”',[
          ch(K(f,'back'),'“You never let me win, did you?”','“Never,” she says. “Not once.” She goes back in spring. In the first week she comes home with a split lip and is in such a good mood that your '+(s.family.some(function(q){return /^father$/i.test(q.role||'')&&q.alive!==false;})?'father asks what’s for supper, and gets a kiss instead.':'neighbour asks if there’s something to celebrate.')),
          ch(K(f,'with'),'“Then train with me first.”','You train with her for a month. You’ve never seen her like that. On the last day she knocks your feet out from under you and helps you up. “I was worried that I’d hurt you,” says your mother. “I’m not any more.”',{lesson:'speed'}),
          ch(K(f,'fear'),'“And if you don’t come home?”','She sits down on the chopping block. “That’s what I think every time you go out through that gate,” says '+n+'. “Every time. And then I hang up the washing.” She doesn’t decide that day. She asks you to come and throw a few with her.')]);
        if(past('k.duty.'+id(f)))scene('duty2',f,'Somebody else’s sandals',
          (X.has(K(f,'fear'))?'She did go back in the end. She told you on a Tuesday, so that it’d be nothing special. ':'')+'There’s a pair of sandals standing at the door that doesn’t belong to anybody. A girl’s sitting in the kitchen, perhaps thirteen, eating as if it might be taken away from her.\n\n“That’s one of mine,” says your mother. “From my squad. She hasn’t got anybody to wash her things.” She says it as if it were about washing.',[
          ch(K(f,'bowl'),'Fill her bowl again and don’t ask anything.','The girl comes on Thursdays after that, and then she comes on Tuesdays as well. In the winter you notice that somebody’s mended your gloves. They’re very crooked stitches.'),
          ch(K(f,'jealous'),'“Did you use to wash MY things?”','“You always said you’d done it yourself,” says '+n+'. “I washed them at night, so that you could say so.” She strokes your hair once, quickly, as if she were brushing something off it. The girl pretends that she’s seen nothing.',{support:true})]);}
      /* ---- father: one recipe ---- */
      if(/^father$/i.test(f.role||'')&&X.age>=10){
        scene('soup',f,'His mother’s soup','Your father’s been standing in the kitchen since this morning. There are eleven pots, and none of them’s the right one.\n\n“She never wrote it down,” says '+n+'. He tastes. He shakes his head. “I thought, I must do it now. While I still know what it’s supposed to taste like.”',[
          ch(K(f,'taste'),'Taste them all, one after the other.','At the seventh pot you say: “This one tastes like the house with the blue door.” He puts down his spoon. You were three when you were last there. “Ginger,” says your father slowly. “She put ginger in it, and always said she didn’t.”'),
          ch(K(f,'write'),'“Tell it to me. I’ll write it down.”','You fill four pages. Half a page of it’s about soup. On the others there’s a dog, a flood, and how she once threw a daimyō’s tax man out of the window. “That belongs to it,” says '+n+'.',{support:true}),
          ch(K(f,'later'),'“Can we do that another time?”','“Of course,” says your father. He pours the eleven pots out into the yard, one after the other. It smells good.',soon('Cook the soup with your father.','He’s still standing at the stove by himself. Cook it with him.'))]);
        if(past('k.soup.'+id(f),3))scene('soup2',f,'What comes after the ginger','Your father’s standing at the stove with the spoon in his hand. He’s been standing there for quite a while.\n\n“What comes after the ginger?” he asks. He laughs a little. It’s the second time this week.'+(X.has(K(f,'write'))?'\n\nThe four pages are hanging beside the window. You wrote them.':''),[
          X.has(K(f,'write'))&&ch(K(f,'read'),'Read it out to him, from the beginning. With the dog.','He stirs, you read. At the part with the tax man he joins in, word for word. That bit’s still there, all of it. You eat at half past ten in the evening. After the ginger comes salt.'),
          !X.has(K(f,'write'))&&ch(K(f,'guess'),'“I’ve forgotten too. Let’s try it out.”','You haven’t forgotten. You try out everything, together, with the wrong things first, so that it takes longer. In the end it’s him who puts in the salt. “There,” says your father. “You see. It’s in the hand.”'),
          ch(K(f,'medic'),'Ask him to go and see a medic with you.','He doesn’t want to. Then he does want to. The medic’s got cold hands and takes her time. It’s not nothing, she says, but it’s slow. On the way home he takes your arm, as he used to when the road was icy, only that he used to be the one who was holding.',{support:true})]);}
      /* ---- brother or sister: the one who stands beside the picture ---- */
      if(f.sib&&!X.role&&(f.age||0)>=12&&X.age>=12){
        var older=(f.age||0)>X.age;
        scene('name',f,older?'“You’re the little one, aren’t you?”':'“You’re the little one of”',(older?n+'’s come second in something again. You came first. ':'Somebody’s asked '+n+' in the street whether '+n+' is “the little one of”, and then they said your name. ')+'Now '+n+'’s sitting on the roof, on the side where one can’t be seen from the street.\n\n“I’m not angry with you,” says '+n+'. “I’m only sick of you. For today.”',[
          ch(K(f,'day'),'“Then I’m not here today.” Sit down on the other side','You sit on the front of the roof, '+n+' sits on the back. After an hour a piece of roof tile comes flying over the ridge with a smiley face scratched on it. You scratch something underneath and throw it back.'),
          ch(K(f,'name'),'“What would you like them to say instead?”',n+' thinks about it for so long that it gets dark. “That I’m the one who finds things,” says '+n+' finally. And that’s true. You simply always thought it was luck. Next time somebody asks, you say: “No. I’m the little one of the one who finds things.”',{support:true}),
          ch(K(f,'lose'),'“Next time I’ll let you win.”',n+' looks at you. “If you ever do that,” says '+n+', “I shan’t ever say another word to you.” That was quite the wrong answer. At least it was funny enough that you both climb down for supper.')]);
        if(past('k.name.'+id(f)))scene('name2',f,'Found',X.has(K(f,'lose'))?n+'’s standing outside your door, soaked through, with a dog that isn’t yours. “I’ve found him,” says '+n+'. “The whole district’s been looking for three days. I did it alone. I didn’t tell you, because you’d have helped.”':n+'’s standing outside your door, soaked through, with a dog on one arm and a child on the other. The whole district’s been looking for them for three days. “There,” says '+n+', out of breath. “I need somebody who’s good at everything else.”',[
          ch(K(f,'crowd'),'Open the window: “'+n+' has found them!”','It’s two in the morning. Lights go on all down the street. By breakfast there are people standing outside the house who’ve lost things: a ring, a goat, a brother. They don’t ask for you.'),
          ch(K(f,'towel'),'Fetch towels, and ask how.','You get the whole story, with all the wrong turnings. You didn’t know half of what '+n+' can do. '+n+' didn’t know that you didn’t.',{lesson:'speed'})]);}
    });
    /* ---- children: twins, and one who's grown up ---- */
    (s.kids||[]).forEach(function(k){
      if(!own(k))return;var n=nm(k),t=k.twin&&(s.kids||[]).filter(function(q){return q.id===k.twin;})[0];
      if(t&&ok(t)&&(k.age||0)>=10&&!X.done('k.twin.'+id(t))){var m=nm(t);
        scene('twin',k,'Only one of the two','The Academy’s written to you. '+n+'’s to go up a year. There’s nothing in it about '+m+'.\n\n'+n+' found the letter first. “I’ve told '+m+' that they want both of us,” says '+n+'. “We’ve got until tomorrow. Do you know how one makes a stamp?”',[
          ch(K(k,'both'),'Fetch '+m+', and put the letter on the table.',m+' reads it. '+m+' reads it again. “You great idiot,” '+m+' tells '+n+', “I’d noticed that you were letting the others copy so that you’d be slower.” They fight so hard that a shelf falls down. In the evening '+m+' packs the bag for '+n+'.'),
          ch(K(k,'stamp'),'“Why don’t you want to go alone?”','“Because I don’t know how that works,” says '+n+' in a very small voice. “Alone. I’ve never tried it.” You practise it, the two of you. You go for a walk round the pond, '+n+' in front and you a long way behind.',{support:true}),
          ch(K(k,'wait'),'Write to the Academy: both, or nobody.','They both stay down. They’re delighted, for about a year. Then '+m+' finds the draft of your letter. '+m+' doesn’t say anything, but starts getting up at five to train.')]);}
      if(t&&ok(t)&&past('k.twin.'+id(k)))scene('twin2',k,'Two of something',n+' and '+nm(t)+' look less alike than they used to. One’s got a scar now, the other’s got a laugh that takes up the whole room.\n\nThey’ve come together. That’s unusual. “We’ve got the same birthday,” says '+n+'. “We’d like to stop getting the same present.”',[
        ch(K(k,'ask'),'“What would each of you like?”',n+' wants an afternoon with you. '+nm(t)+' wants an afternoon without anybody. You’ve given them two of everything all their lives, and it never occurred to you to ask.'),
        ch(K(k,'swap'),'Give each of them what the other one always wanted.','It’s quiet in the room. “You noticed that?” says '+nm(t)+'. They don’t swap back. They think about it for a whole evening, you can hear them through the wall.',{support:true})]);
      if((k.age||0)>=16&&!k.defected&&k.role!=='Baby'&&(!window.LINEAGE||!s.ln||!s.ln.k||!s.ln.k[Growth.key(k)]||s.ln.k[Growth.key(k)].w==='quiet'))scene('other',k,'Something with bread',n+'’s put the headband on the kitchen table. It isn’t dirty, and it isn’t broken. It’s been polished.\n\n“I’m good at it,” says '+n+'. “I know. They all say so.” '+n+' turns it round, so that the metal’s underneath. “I’ve been getting up at three for half a year now. That isn’t training. It’s the bakery behind the bridge.”',[
        ch(K(k,'bread'),'“Have you brought any?”',n+' stares at you. Then '+n+' pulls a loaf out of the bag. It’s burnt underneath and it’s got a hole in the middle. You eat all of it. “The next one won’t have a hole,” says '+n+'. The headband stays lying there until you put it in the drawer with the spoons.'),
        ch(K(k,'both'),'“Can’t you do both?”','“You couldn’t,” says '+n+'. That hits home. You talk about it until three, and then '+n+' has to go. '+n+' takes the headband along, just in case, and flour gets into the knot.',{support:true}),
        ch(K(k,'no'),'“You’re throwing something away.”',n+' nods, as if '+n+' had been expecting that very sentence, and puts the headband back on. It’s crooked. '+n+'’s never tied it crookedly before.',soon('Visit the bakery behind the bridge.','There’s a bakery behind the bridge. Go there at three in the morning.'))]);
      if(past('k.other.'+id(k)))scene('other2',k,'Three in the morning',X.has(K(k,'no'))?'There’s a light on in the bakery behind the bridge. You see '+n+' through the window, sleeves rolled up, flour as far as the elbows, singing. You’ve never heard '+n+' sing.\n\nThen '+n+' sees you, and stops.':'“Come in, but wash your hands,” says '+n+'. It’s three in the morning, and warm, and there’s a dent in the big trough that’s just as high as a kunai.\n\n“Somebody tried to rob us,” says '+n+'. “I asked him first if he was hungry.” There’s a boy sitting in the corner, kneading, with a very red ear.',[
        ch(K(k,'knead'),'Wash your hands and knead.','You’re dreadful at it. '+n+' lets you get on with it for quite a while. “You’re strangling it,” '+n+' says then, and takes your hands and shows you. You’ve shown '+n+' so many things that way.'),
        ch(K(k,'proud'),'“I was wrong.”',n+' goes on shaping loaves. Six of them. Seven. “Say it again when it’s light,” says '+n+' in a muffled voice, “then I’ll believe it.” You wait until it’s light.',{support:true})]);
    });
    return out;
  };
  if(typeof familyScenes!=='undefined')window.KIN_SCENES=1;
})();
