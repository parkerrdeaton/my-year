'use strict';
/* content.js: The questions themselves. Change wording here. */
/* ---------- content: the template's questions ---------- */
const P = y => y + 1;
const STEPS = y => [
  ...[
    ['how','How has this year gone?'],['well','What went well?'],['badly','What went badly?'],['why','Why?'],['lessons','What lessons did I learn?'],
    ['system','What habit or system accounted for most of my success?'],
    ['valuable','What are the most valuable ways I spend my time?','How can I find more time for this?'],
    ['happy','What brought me the most happiness?','How can I help these activities to happen more often?'],
    ['people','Who are the people that had the greatest impact on me?','How can I see and collaborate with them more?'],
    ['unfinished','What did I expect to complete, but didn’t?','Is this still an important goal of mine? If so, how can I make future follow-through more likely?'],
    ['waste','What are the least valuable ways I am spending my time?','How can I prevent myself from continuing to spend time in this way?'],
    ['shifted','How have my goals or priorities shifted over the last few months?','Is there anything I am still doing that is no longer in alignment? Why?']
  ].map(([id,q,f]) => ({id,section:'Review',q,fields:[{id,q},...(f?[{id:id+'2',q:f}]:[])]})),
  {id:'memories',section:'Memories',q:'What do you want to remember?',short:'Memories',optional:true,hint:'Optional. Fill in any that come to mind.',fields:['Best surprise','Best meal','Coolest new experience','Favourite weekend','Favourite first meeting','Favourite new city','Favourite new emotion','Favourite new walk','Favourite new friend','Favourite tour','Favourite day','Most intense week','Favourite quiet moment','Favourite artist','Favourite song','Favourite quote'].map((q,i)=>({id:'m'+i,q}))},
  ...[
    ['miserable','What would I do this year if I wanted to make 85-year-old me miserable?'],['wish','What would 85-year-old me wish I did more of?'],
    ['greatday','What are the things I do to make my day go great?'],['badday','What things make my days go terribly?'],
    ['fakeprod','What do I think is productive that isn’t?'],['realprod','What is productive that I don’t realise?'],
    ['less','What do I want to do less of with my time?'],['more','What do I want to do more of with my time?'],
    ['ideal','What does an ideal normal day look like? Write it out.'],['talks','What conversations do I need to have?'],
    ['habits','What are the habits I’m committing to starting and stopping?']
  ].map(([id,q]) => ({id,section:'Plan',q,fields:[{id,q}]})),
  ...[
    ['success',`What would have had to have happened by the end of ${P(y)} for me to look back on the year and consider it a success?`],
    ['become',`Who do I need to become for ${P(y)}’s chapter of my life story to turn out the way I would write it?`],
    ['advice','Knowing what I know now, what advice would I give to myself 12 months ago?','You probably still need to hear this now.']
  ].map(([id,q,hint]) => ({id,section:'Final thoughts',q,hint,fields:[{id,q}]})),
  {id:'notes',section:'Notes',q:'Anything else on your mind?',short:'Miscellaneous notes',optional:true,fields:[{id:'notes',q:'Miscellaneous notes and reflections'}]}
];
const AREAS = ['Career','Health','Relationships','Personal projects'];

