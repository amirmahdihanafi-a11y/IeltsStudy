import {l,title,esc} from './common.js';
const sheets=[
 ['Opinion essay','State your degree of agreement in the introduction. Develop one reason in each body paragraph. Weigh a limitation if it affects your position. Return to the same position in the conclusion.'],
 ['Discussion essay','Explain the reasoning behind both views. Give each view a concrete example and make your own position clear throughout.'],
 ['Advantages and disadvantages','Group benefits and costs by the people affected. For an “outweigh” prompt, compare their scale, likelihood or duration and give a clear judgement.'],
 ['Problem and solution','Identify the precise problem and explain how it arises. Match each proposed solution to a cause, a responsible actor and a plausible outcome.'],
 ['Two-part questions','Underline each question. Answer both in your introduction and develop each with its own explanation and example.'],
 ['Academic Task 1 overview','Find the main contrast before choosing figures. For trends, identify the overall direction and exceptions. For a static chart, group major differences. For a map, describe the dominant land-use change. For a process, identify its starting point, end point and main phases.'],
 ['Overview language','“Overall, X increased while Y remained relatively stable.” Use this only when both patterns are visible. For a process, try “The process begins with … and ends when …”. Support the overview with selected details in the body.'],
 ['General Training letters','Identify the recipient and choose a consistent register. Open with the purpose of the letter. Cover each bullet with a specific detail. Close with the action or response you want.'],
 ['Speaking Part 2 story','Use one minute to note a setting, a turning point and the effect on you. Start with a concrete scene. Explain what happened, how you reacted and why the experience mattered.'],
 ['Linking ideas','Use “for instance” for a specific case, “whereas” for contrast and “as a result” for a consequence. A clear pronoun reference or repeated key noun can connect sentences naturally.']
];
const ideas=[
 ['Cities and transport','A frequent bus service can widen access to work. Consider shift workers, last-mile connections and the cost of serving quiet routes.'],
 ['Education and work','Work placements connect theory to practical decisions. Unpaid placements may exclude students who need an income.'],
 ['Technology','Online appointments save travel time. People without reliable internet still need an accessible alternative.'],
 ['Environment','Shared gardens can cool a street and support wildlife. Compare their maintenance costs with those of paved public space.'],
 ['Health and sport','Safe walking routes support regular activity. Ask whether the benefit reaches older residents and people with disabilities.'],
 ['Culture and media','Late museum hours can reach workers. Consider staffing costs and whether local transport runs late enough.'],
 ['Family and community','Shared childcare can ease costs and isolation. Reliable schedules and safeguarding affect whether a scheme succeeds.']
];
export function library(root){
  const group=(heading,rows)=>'<section class="panel"><h2>'+heading+'</h2>'+rows.map(([t,body])=>'<details><summary lang="en">'+esc(t)+'</summary><p dir="ltr" lang="en">'+esc(body)+'</p></details>').join('')+'</section>';
  root.innerHTML=title(l('Study library','کتابخانه مطالعه'),l('Band 7+ writing and speaking reference.','راهنمای نوشتن و گفتار برای نمره ۷ به بالا.'))+
    '<p class="notice">'+l('Adapt each structure to the question. Memorised introductions and stock stories can weaken task relevance.','هر ساختار را با پرسش تطبیق دهید. مقدمه‌ها و داستان‌های حفظی ممکن است ارتباط پاسخ را تضعیف کنند.')+'</p>'+
    group(l('Cheat sheets','راهنمای سریع'),sheets)+group(l('Topic idea bank','بانک ایده موضوعی'),ideas)+
    '<section class="panel"><h2>'+l('Keyboard shortcuts','میان‌برهای صفحه کلید')+'</h2><p><kbd>Alt</kbd> + <kbd>1</kbd> '+l('Dashboard','میز تمرین')+' · <kbd>Alt</kbd> + <kbd>2</kbd> '+l('Writing','نوشتن')+' · <kbd>Alt</kbd> + <kbd>3</kbd> '+l('Speaking','گفتار')+' · <kbd>Esc</kbd> '+l('Close mobile navigation','بستن منوی موبایل')+'</p></section>';
}
