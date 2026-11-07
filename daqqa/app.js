// كود دقّة كامل: الحركات، الشخصية، تحليل الأغنية، تركيب التمرين، التقدم، والنسخة.
// يتحمّل من index.html كـmodule. Three.js من vendor/ (عن طريق importmap في index.html) باش يخدم بلا نت.
// البيانات كلها في localStorage متاع الموبايل نفسه، ما تمشيش لحتى سيرفر.
const $ = s => document.querySelector(s);
document.documentElement.lang = 'ar';
document.documentElement.dir = 'rtl';
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- مقاسات الجسم (بالمتر) ---------- */
const L1 = .42, L2 = .42, ANK = .07, H0 = L1 + L2 + ANK;
const HIPX = .1, SHX = .19, SHY = .44, UA = .28, FA = .26;
const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ---------- الوضعيات ----------
   dx/dy/dz: حركة الجسم كله. tw: لفة الورك. sp: [ميلة لقدام، ميلة لجنب، لفة الصدر].
   la/ra اليدين: [رفعة لقدام، رفعة لجنب، ثنية الكوع، مرجحة لقدام].
   lf/rf الرجلين: [x، الطول عن الأرض، z]. "l" هي يسار الشخصية، وتطلع يمين الشاشة (زي المراية). */
const BASE = {dx:0, dy:0, dz:0, tw:0, bp:0, sp:[0,0,0], la:[0,10,12,0], ra:[0,10,12,0], lf:[.12,0,0], rf:[-.12,0,0], lh:null, rh:null};
// bp: ميلة الجسم كله لقدام (بوش أب). lh/rh: لو فيهم مكان [x، الطول، z]، اليد تمشيله بالزبط (على الكرسي مثلاً)
const P = o => ({...BASE, ...o});
const flipX = v => v && [-v[0], v[1], v[2]];
const M = p => ({dx:-p.dx, dy:p.dy, dz:p.dz, tw:-p.tw, bp:p.bp, sp:[p.sp[0], -p.sp[1], -p.sp[2]], la:p.ra, ra:p.la,
  lf:[-p.rf[0], p.rf[1], p.rf[2]], rf:[-p.lf[0], p.lf[1], p.lf[2]], lh:flipX(p.rh), rh:flipX(p.lh)});
const ease = s => (1 - Math.cos(Math.PI * s)) / 2;
// نوقفوا على الوضعية لحظة بعد الدقة، وبعدها نتحركوا ونوصلوا مع الدقة الجاية بالزبط، باش الحركة تبان ضاربة
const HOLD = .14;
const snap = s => ease(clamp((s - HOLD) / (1 - HOLD), 0, 1));
function lerpPose(a, b, s){
  const o = {};
  for (const k in BASE){
    const va = a[k], vb = b[k];
    // لو وضعية فيها مكان لليد والتانية لا (بين حركتين)، ناخذوا الأقرب
    if (va == null || vb == null) o[k] = s < .5 ? va : vb;
    else o[k] = Array.isArray(va) ? va.map((x, i) => x + (vb[i] - x) * s) : va + (vb - va) * s;
  }
  // الرجل اللي تمشي على الأرض نرفعوها شوية في الطريق، باش ما تبانش تتزحلق
  for (const k of ['lf','rf']){
    const dist = Math.hypot(b[k][0] - a[k][0], b[k][2] - a[k][2]);
    if (dist > .05) o[k][1] += Math.sin(Math.PI * s) * Math.min(.1, dist * .3);
  }
  return o;
}

const guard = [50,15,110,0], behindHead = [150,30,110,0], up = [172,12,0,0], atShoulder = [30,25,150,0];
const flyOpen = [0,90,20,-10], flyClosed = [0,85,15,88], clapArms = [0,72,15,100];
function mv(id, name, cue, mus, int, cycle, flags, keys){ return {id, name, cue, mus, int, cycle, ...flags, keys:keys()}; }
const MOVES = [
  /* ----- خفيف: تسخين، تبريد، ومط ----- */
  mv('march','مشية في المكان','ارفع ركبة ركبة، ويديك عكس رجليك',['legs'],1,2,{warm:1,cool:1},()=>{
    const A = P({lf:[.12,.18,.12], la:[-20,10,40,0], ra:[35,10,40,0]});
    const S = P({la:[8,10,40,0], ra:[8,10,40,0]});
    return [A,S,M(A),S];}),
  mv('steptouch','خطوة جنب ولمّة','خطوة لجنب، وجيب الرجل التانية لعندها وصفّق',['legs'],1,4,{warm:1,cool:1},()=>{
    const W = P({lf:[.3,0,0], rf:[-.3,0,0], la:[0,45,20,0], ra:[0,45,20,0]});
    const C = P({dx:-.14, dy:-.03, lf:[-.06,.03,0], rf:[-.3,0,0], la:clapArms, ra:clapArms});
    return [W,C,W,M(C)];}),
  mv('grapevine','خطوة متشابكة','خطوة لجنب، الرجل التانية تقطع من ورا، وخطوة ولمّة',['legs'],1,8,{warm:1,cool:1},()=>{
    const out = [0,40,20,0];
    const k0 = P({dx:-.2, lf:[-.08,.03,0], rf:[-.32,0,0], la:clapArms, ra:clapArms});
    const k1 = P({dx:-.05, lf:[.16,0,0], rf:[-.32,0,0], la:out, ra:out});
    const k2 = P({dx:.08, tw:-8, lf:[.16,0,0], rf:[.02,0,-.14], la:out, ra:out});
    const k3 = P({dx:.2, lf:[.32,0,0], rf:[.02,0,-.14], la:out, ra:out});
    return [k0,k1,k2,k3,M(k0),M(k1),M(k2),M(k3)];}),
  mv('boxstep','خطوة مربع','رجل لقدام، التانية لقدام، ورجّعهم لورا وحدة وحدة',['legs'],1,4,{warm:1,cool:1},()=>{
    const a = [25,10,70,0], b = [-10,10,70,0];
    return [P({lf:[.14,0,.22], la:b, ra:a}), P({dz:.1, lf:[.14,0,.22], rf:[-.14,0,.22], la:a, ra:b}),
            P({dz:.05, lf:[.12,0,0], rf:[-.14,0,.22], la:b, ra:a}), P({la:a, ra:b})];}),
  mv('heeldig','كعب لقدام','كعبك لقدام، ويديك يدفعوا لقدام ويرجعوا',['legs','arms'],1,2,{warm:1,cool:1},()=>{
    const A = P({dy:-.04, lf:[.14,0,.3], la:[82,10,8,0], ra:[82,10,8,0]});
    const S = P({dy:-.02, la:[45,20,120,0], ra:[45,20,120,0]});
    return [A,S,M(A),S];}),
  mv('armswing','تمرجيح اليدين','مرجح يديك لفوق ولورا، وركبك تنزل مع الدقة',['arms'],1,2,{warm:1,cool:1},()=>{
    return [P({la:[150,10,10,0], ra:[150,10,10,0]}), P({dy:-.08, dz:-.02, sp:[12,0,0], la:[-35,10,10,0], ra:[-35,10,10,0]})];}),
  mv('circles','دوائر بالذراعين','افتح يديك لجنب وارسم دواير صغيرة',['arms'],1,4,{warm:1,cool:1},()=>{
    const f = {lf:[.18,0,0], rf:[-.18,0,0]};
    return [P({...f, la:[0,100,0,0], ra:[0,100,0,0]}), P({...f, la:[0,90,0,18], ra:[0,90,0,18]}),
            P({...f, la:[0,80,0,0], ra:[0,80,0,0]}), P({...f, la:[0,90,0,-18], ra:[0,90,0,-18]})];}),
  mv('frontraise','رفع اليدين لقدام','يديك مدودين، ارفعهم لحد كتافك ونزلهم بالراحة',['arms'],1,4,{warm:1, eqOpt:'weights'},()=>{
    const f = {dy:-.02, lf:[.18,0,0], rf:[-.18,0,0]};
    return [P({...f, la:[5,10,5,0], ra:[5,10,5,0]}), P({...f, la:[90,10,5,0], ra:[90,10,5,0]})];}),
  mv('lateralraise','رفع اليدين لجنب','ارفع يديك لجنب لحد كتافك ونزلهم بالراحة',['arms'],1,4,{eqOpt:'weights'},()=>{
    const f = {dy:-.02, lf:[.18,0,0], rf:[-.18,0,0]};
    return [P({...f, la:[0,15,10,0], ra:[0,15,10,0]}), P({...f, la:[0,88,10,0], ra:[0,88,10,0]})];}),
  mv('chestfly','فتح وسكّر الصدر','يديك على طول كتافك، افتحهم وسكّرهم قدام صدرك',['arms'],1,2,{warm:1},()=>{
    const f = {dy:-.03, lf:[.18,0,0], rf:[-.18,0,0]};
    return [P({...f, la:flyOpen, ra:flyOpen}), P({...f, la:flyClosed, ra:flyClosed})];}),
  mv('sidebend','ميلة لجنب','يد لفوق، وميل بشوية للجنب التاني',['core'],1,4,{warm:1,cool:1},()=>{
    const L = P({lf:[.2,0,0], rf:[-.2,0,0], sp:[0,24,0], ra:[0,165,15,0], la:[0,12,10,0]});
    return [L,M(L)];}),
  mv('twist','لفّة الجذع','رجليك ثابتين، ولف صدرك لجنب وللجنب التاني',['core'],1,4,{warm:1,cool:1,back:1},()=>{
    const L = P({lf:[.2,0,0], rf:[-.2,0,0], dy:-.03, sp:[0,0,40], la:[85,25,100,0], ra:[85,25,100,0]});
    return [L,M(L)];}),
  mv('sideleg','رجل لجنب','ارفع رجلك لجنب بالراحة ورجّعها',['legs'],1,8,{},()=>{
    const S = P({la:[0,50,10,0], ra:[0,50,10,0]});
    const U = P({dx:-.04, sp:[0,-8,0], lf:[.5,.22,0], rf:[-.12,0,0], la:[0,60,10,0], ra:[0,60,10,0]});
    return [S,U,S,M(U)];}),
  mv('hinge','انحناءة الورك','يديك ورا راسك، ميل لقدام بظهر مستقيم وارجع',['legs','core'],1,4,{back:1},()=>{
    const f = {lf:[.18,0,0], rf:[-.18,0,0]};
    return [P({...f, la:behindHead, ra:behindHead}), P({...f, dy:-.04, dz:-.1, sp:[52,0,0], la:behindHead, ra:behindHead})];}),
  mv('calf','طلعة على صوابعك','اطلع على أطراف صوابعك وانزل بالراحة',['legs'],1,2,{warm:1},()=>{
    const a = [0,25,10,0];
    return [P({la:a, ra:a}), P({dy:.045, lf:[.12,.045,0], rf:[-.12,.045,0], la:a, ra:a})];}),

  mv('kickback','رجل لورا','ميل لقدام شوية، وادفع رجلك لورا ولفوق بالراحة',['legs'],1,4,{},()=>{
    const S = P({sp:[14,0,0], la:[40,15,100,0], ra:[40,15,100,0]});
    const K = P({dz:.03, sp:[24,0,0], lf:[.12,.2,-.42], la:[40,15,100,0], ra:[40,15,100,0]});
    return [S,K,S,M(K)];}),

  /* ----- الأدوات -----
     eq: الأداة اللي لازمة. eqOpt: الأداة تبان لو عنده بس الحركة تمشي بلاها.
     chair: z مكان الكرسي (سالب = وراه). view: نلفوا المسرح باش الحركة تبان من جنب. slow: تقوية بس، مش كارديو */
  mv('chairsquat','اقعد وقوم من الكرسي','الكرسي وراك. اقعد بالراحة وقوم من غير ما تتسند بيديك',['legs'],1,4,{eq:'chair', chair:-.42, warm:1},()=>{
    const f = {lf:[.2,0,.08], rf:[-.2,0,.08]};
    return [P({...f, la:[15,10,20,0], ra:[15,10,20,0]}), P({...f, dy:-.352, dz:-.3, sp:[28,0,0], la:[70,10,10,0], ra:[70,10,10,0]})];}),
  mv('seatedmarch','مشية وانت قاعد','اقعد على طرف الكرسي وظهرك مستقيم، وارفع ركبة ركبة',['legs'],1,2,{eq:'chair', chair:-.42, warm:1, cool:1},()=>{
    const f = {dy:-.352, dz:-.32, sp:[4,0,0]};
    const A = P({...f, lf:[.15,.16,.22], rf:[-.15,0,.16], la:[-10,10,80,0], ra:[40,10,80,0]});
    const S = P({...f, lf:[.15,0,.16], rf:[-.15,0,.16], la:[15,10,80,0], ra:[15,10,80,0]});
    return [A,S,M(A),S];}),
  mv('dips','ديبس على الكرسي','يديك على طرف الكرسي وراك، انزل بكوعك لورا واطلع',['arms'],2,4,{eq:'chair', chair:-.5, view:70, slow:1},()=>{
    const f = {sp:[6,0,0], lf:[.15,0,.4], rf:[-.15,0,.4], lh:[.2,.48,-.31], rh:[-.2,.48,-.31]};
    return [P({...f, dy:-.44, dz:-.06}), P({...f, dy:-.63, dz:-.05})];}),
  mv('inclinepush','بوش أب على الكرسي','يديك على الكرسي، جسمك خط واحد، انزل بصدرك للكرسي واطلع',['arms','core'],2,4,{eq:'chair', chair:.62, view:-70, slow:1},()=>{
    const f = {lf:[.12,0,-.6], rf:[-.12,0,-.6], lh:[.22,.48,.47], rh:[-.22,.48,.47]};
    return [P({...f, bp:51, dy:-.31, dz:.05}), P({...f, bp:61, dy:-.43, dz:.13})];}),
  mv('stepup','طلعة على الكرسي','رجل على الكرسي، اطلع بيها، وانزل بالراحة، وبدّل',['legs'],2,8,{eq:'chair', chair:.45, view:-65, knee:1},()=>{
    const S = P({la:[15,10,30,0], ra:[15,10,30,0]});
    const A = P({dz:.1, sp:[12,0,0], lf:[.1,.47,.4], la:[40,10,60,0], ra:[-10,10,60,0]});
    const B = P({dy:.47, dz:.4, lf:[.1,.47,.42], rf:[-.1,.47,.42], la:[15,10,30,0], ra:[15,10,30,0]});
    const C = P({dy:.08, dz:.16, sp:[6,0,0], lf:[.1,.47,.4], rf:[-.12,0,0], la:[15,10,30,0], ra:[15,10,30,0]});
    return [S,A,B,C,S,M(A),M(B),M(C)];}),
  mv('curl','رفع الشيش للكتف','كوعك لاصق في جنبك، ارفع الشيشة لكتفك ونزلها بالراحة',['arms'],2,4,{eq:'weights', slow:1},()=>{
    const f = {lf:[.16,0,0], rf:[-.16,0,0]};
    return [P({...f, la:[6,8,10,0], ra:[6,8,10,0]}), P({...f, la:[12,8,140,0], ra:[12,8,140,0]})];}),
  mv('row','سحب الشيش لورا','ميل لقدام بظهر مستقيم، واسحب الشيش لجنبك',['arms','core'],2,4,{eq:'weights', slow:1, back:1},()=>{
    const f = {dy:-.06, dz:-.08, sp:[45,0,0], lf:[.18,0,0], rf:[-.18,0,0]};
    return [P({...f, la:[45,8,0,0], ra:[45,8,0,0]}), P({...f, la:[-15,10,60,0], ra:[-15,10,60,0]})];}),
  mv('goblet','سكوات بالشيشة','شد الشيشة قدام صدرك وانزل سكوات',['legs'],2,4,{eq:'weights', knee:1, slow:1},()=>{
    const ar = [40,10,140,18];
    return [P({lf:[.22,0,0], rf:[-.22,0,0], la:ar, ra:ar}), P({dy:-.3, dz:-.12, sp:[34,0,0], lf:[.24,0,.02], rf:[-.24,0,.02], la:[20,10,150,18], ra:[20,10,150,18]})];}),
  mv('rdl','ميلة بالشيش','الشيش قدام رجليك، ميل لقدام بظهر مستقيم وركبك مرخية، وارجع',['legs','core'],2,4,{eq:'weights', back:1, slow:1},()=>{
    const f = {lf:[.16,0,0], rf:[-.16,0,0]};
    return [P({...f, la:[2,6,0,0], ra:[2,6,0,0]}), P({...f, dy:-.05, dz:-.12, sp:[50,0,0], la:[50,6,0,0], ra:[50,6,0,0]})];}),
  mv('triceps','شيشة ورا الراس','شد الشيشة فوق راسك، نزلها ورا راسك بكوعك وارفعها',['arms'],2,4,{eq:'weights', slow:1},()=>{
    const f = {lf:[.16,0,0], rf:[-.16,0,0]};
    return [P({...f, la:[170,12,10,0], ra:[170,12,10,0]}), P({...f, la:[165,14,140,0], ra:[165,14,140,0]})];}),
  mv('wlunge','لنج بالشيش','الشيش في يديك جنبك، رجل لورا وانزل، وبدّل',['legs'],2,8,{eq:'weights', knee:1, slow:1},()=>{
    const ar = [2,8,5,0];
    const S = P({la:ar, ra:ar});
    const L = P({dy:-.3, dz:-.06, sp:[4,0,0], lf:[.12,0,.16], rf:[-.12,.07,-.62], la:ar, ra:ar});
    return [S,L,S,M(L)];}),
  mv('bcurl','كيرل بالحبل','اوقف على الحبل، ارفع يديك لكتفك ونزلهم بالراحة',['arms'],2,4,{eq:'band', band:'feet', slow:1},()=>{
    const f = {lf:[.16,0,0], rf:[-.16,0,0]};
    return [P({...f, la:[6,8,10,0], ra:[6,8,10,0]}), P({...f, la:[12,8,140,0], ra:[12,8,140,0]})];}),
  mv('bsquat','سكوات بالحبل','اوقف على الحبل ويديك عند كتافك، انزل سكوات واطلع',['legs'],2,4,{eq:'band', band:'feet', knee:1, slow:1},()=>{
    return [P({lf:[.2,0,0], rf:[-.2,0,0], la:atShoulder, ra:atShoulder}), P({dy:-.3, dz:-.12, sp:[34,0,0], lf:[.22,0,.02], rf:[-.22,0,.02], la:[10,25,150,0], ra:[10,25,150,0]})];}),
  mv('brow','سحب الحبل','الحبل مربوط قدامك، اسحبه لصدرك وكوعك لورا',['arms','core'],2,4,{eq:'band', band:'front', slow:1},()=>{
    const f = {dy:-.04, lf:[.16,0,.08], rf:[-.16,0,-.08]};
    return [P({...f, la:[85,10,0,0], ra:[85,10,0,0]}), P({...f, la:[20,12,110,0], ra:[20,12,110,0]})];}),
  mv('bpress','دفع الحبل لقدام','الحبل مربوط وراك، ادفع يديك لقدام وارجعهم بالراحة',['arms'],2,4,{eq:'band', band:'back', slow:1},()=>{
    const f = {dy:-.03, lf:[.16,0,.1], rf:[-.16,0,-.1]};
    return [P({...f, la:[55,35,120,0], ra:[55,35,120,0]}), P({...f, la:[88,8,0,0], ra:[88,8,0,0]})];}),
  mv('pullapart','فتح الحبل','الحبل بين يديك قدامك، افتحه لجنب لين يلمس صدرك',['arms'],1,4,{eq:'band', band:'hands', slow:1},()=>{
    const f = {lf:[.16,0,0], rf:[-.16,0,0]};
    return [P({...f, la:[0,86,0,80], ra:[0,86,0,80]}), P({...f, la:[0,86,0,22], ra:[0,86,0,22]})];}),
  mv('rope','نط الحبل','نطات صغيرة على أطراف صوابعك، والحبل يدور من رسغك',['legs'],3,1,{eq:'rope', impact:1, met:11.8, ropeOff:0},()=>{
    const ar = [12,35,70,0];
    return [P({dy:-.03, lf:[.1,0,0], rf:[-.1,0,0], la:ar, ra:ar}), P({dy:.07, lf:[.1,.07,0], rf:[-.1,.07,0], la:ar, ra:ar})];}),
  mv('ropeskip','نط الحبل رجل رجل','زي الملاكمين: كل نطة على رجل',['legs'],3,2,{eq:'rope', impact:1, met:11.8, ropeOff:.5},()=>{
    const ar = [12,35,70,0];
    const A = P({dy:.03, lf:[.1,.08,.02], rf:[-.1,0,0], la:ar, ra:ar});
    return [A,M(A)];}),

  /* ----- متوسط ----- */
  mv('buttkicks','كعب لورا','كعبك يطلع لورا قريب من مؤخرتك، رجل رجل',['legs'],2,2,{},()=>{
    const ar = [40,12,110,0];
    const A = P({lf:[.12,.34,-.2], la:ar, ra:ar}), S = P({dy:-.02, la:ar, ra:ar});
    return [A,S,M(A),S];}),
  mv('kneepull','ركبة وسحب','يديك لفوق، وانت ترفع ركبتك اسحبهم لتحت',['legs','core'],2,4,{},()=>{
    const S = P({la:[160,15,10,0], ra:[160,15,10,0]});
    const K = P({dy:-.02, lf:[.1,.38,.22], sp:[14,0,0], la:[40,20,120,0], ra:[40,20,120,0]});
    return [S,K,S,M(K)];}),
  mv('crosscrunch','كوع على الركبة','ارفع ركبتك وجيب عليها الكوع المعاكس',['core'],2,4,{},()=>{
    const S = P({la:behindHead, ra:behindHead});
    const A = P({dy:-.02, lf:[.06,.36,.2], sp:[22,0,28], la:behindHead, ra:[40,5,140,0]});
    return [S,A,S,M(A)];}),
  mv('sidecrunch','كرنش جانبي','ركبتك تطلع لجنب، وكوعك ينزل لعندها',['core'],2,4,{},()=>{
    const S = P({lf:[.16,0,0], rf:[-.16,0,0], la:behindHead, ra:behindHead});
    const A = P({lf:[.34,.3,.05], rf:[-.16,0,0], sp:[0,22,0], la:[0,60,140,0], ra:behindHead});
    return [S,A,S,M(A)];}),
  mv('squat','سكوات','انزل كأنك بتقعد على كرسي، ثقلك على كعبينك وظهرك مستقيم',['legs'],2,4,{knee:1},()=>{
    const U = P({lf:[.2,0,0], rf:[-.2,0,0], la:[15,10,30,0], ra:[15,10,30,0]});
    const D = P({dy:-.3, dz:-.12, sp:[38,0,0], lf:[.22,0,.02], rf:[-.22,0,.02], la:[52,8,5,0], ra:[52,8,5,0]});
    return [U,D];}),
  mv('sumo','سكوات واسع','رجليك مفتوحين واسع، انزل وركبك لبرا',['legs'],2,4,{knee:1},()=>{
    const f = {lf:[.38,0,.04], rf:[-.38,0,.04]};
    return [P({...f, la:[40,20,120,0], ra:[40,20,120,0]}), P({...f, dy:-.25, dz:-.05, sp:[16,0,0], la:[55,20,115,0], ra:[55,20,115,0]})];}),
  mv('rlunge','لنج لورا','رجّع رجل لورا وانزل بشوية، وبدّل',['legs'],2,8,{knee:1},()=>{
    const S = P({la:[20,10,30,0], ra:[20,10,30,0]});
    const L = P({dy:-.3, dz:-.06, sp:[6,0,0], lf:[.12,0,.16], rf:[-.12,.07,-.62], la:[70,10,15,0], ra:[70,10,15,0]});
    return [S,L,S,M(L)];}),
  mv('lungepunch','لنج مع بوكس','رجل لورا، وانت نازل اضرب لقدام',['legs','arms'],2,8,{knee:1},()=>{
    const S = P({la:guard, ra:guard});
    const L = P({dy:-.28, dz:-.06, sp:[4,0,-16], lf:[.12,0,.16], rf:[-.12,.07,-.6], la:[88,4,0,14], ra:guard});
    return [S,L,S,M(L)];}),
  mv('slunge','لنج جنبي','رجليك مفتوحين، ميل على رجل وانزل والتانية مدودة',['legs'],2,8,{knee:1},()=>{
    const f = {lf:[.36,0,0], rf:[-.36,0,0]};
    const S = P({...f, la:[20,10,30,0], ra:[20,10,30,0]});
    const L = P({...f, dx:.2, dy:-.24, dz:-.08, sp:[28,0,0], la:[45,10,20,0], ra:[45,10,20,0]});
    return [S,L,S,M(L)];}),
  mv('stepjack','جاك بلا نط','رجل لجنب ويديك لفوق، رجل رجل',['legs','arms'],2,4,{},()=>{
    const I = P({la:[0,8,5,0], ra:[0,8,5,0]});
    const O = P({dx:.06, lf:[.44,0,0], rf:[-.12,0,0], la:[0,160,5,0], ra:[0,160,5,0]});
    return [I,O,I,M(O)];}),
  mv('punch','بوكس لقدام','ركبك مرخية، واضرب لقدام يد يد',['arms','core'],2,2,{},()=>{
    const f = {dy:-.05, lf:[.16,0,.1], rf:[-.16,0,-.1]};
    return [P({...f, sp:[4,0,-18], la:[88,4,0,14], ra:guard}), P({...f, sp:[4,0,18], la:guard, ra:[88,4,0,14]})];}),
  mv('crosspunch','بوكس معاكس','لف جسمك مع الضربة، وكعبك اللي ورا يطلع شوية',['arms','core'],2,2,{},()=>{
    const f = {dy:-.04};
    return [P({...f, tw:-12, sp:[4,0,-30], lf:[.18,0,.06], rf:[-.18,.03,-.06], la:[90,0,0,32], ra:guard}),
            P({...f, tw:12, sp:[4,0,30], lf:[.18,.03,-.06], rf:[-.18,0,.06], la:guard, ra:[90,0,0,32]})];}),
  mv('uppercut','أبركت','انزل شوية وطلّع قبضتك لفوق قدام وجهك',['arms','core'],2,2,{},()=>{
    const f = {lf:[.2,0,0], rf:[-.2,0,0]};
    return [P({...f, dy:-.1, sp:[10,0,-22], la:[70,10,100,0], ra:guard}), P({...f, dy:-.1, sp:[10,0,22], la:guard, ra:[70,10,100,0]})];}),
  mv('uppunch','ضرب لفوق','ادفع يد لفوق والتانية عند كتفك، وبدّل',['arms'],2,2,{eqOpt:'weights'},()=>{
    const f = {dy:-.03, lf:[.2,0,0], rf:[-.2,0,0]};
    return [P({...f, la:up, ra:atShoulder}), P({...f, la:atShoulder, ra:up})];}),
  mv('speedbag','دوّامة اليدين','يديك قدام صدرك، ودورهم على بعض بسرعة',['arms'],2,1,{},()=>{
    const f = {dy:-.06, lf:[.2,0,0], rf:[-.2,0,0]};
    return [P({...f, la:[78,15,115,0], ra:[98,15,90,0]}), P({...f, la:[98,15,90,0], ra:[78,15,115,0]})];}),
  mv('kick','ركلة لقدام','ارفع رجلك واركل لقدام، ويديك قدام وجهك',['legs','core'],2,4,{},()=>{
    const S = P({dy:-.03, la:guard, ra:guard});
    const K = P({dz:-.04, sp:[-8,0,0], lf:[.12,.55,.6], la:guard, ra:guard});
    return [S,K,S,M(K)];}),

  /* ----- قوي ----- */
  mv('squatpress','سكوات ودفع لفوق','انزل سكوات، وانت طالع ادفع يديك لفوق',['legs','arms'],3,4,{knee:1},()=>{
    const D = P({dy:-.3, dz:-.12, sp:[38,0,0], lf:[.22,0,.02], rf:[-.22,0,.02], la:atShoulder, ra:atShoulder});
    const U = P({dy:.02, lf:[.2,0,0], rf:[-.2,0,0], la:up, ra:up});
    return [D,U];}),
  mv('jacks','جامبنج جاك','نط وافتح رجليك ويديك مع بعض',['legs','arms'],3,2,{impact:1},()=>{
    const I = P({la:[0,8,5,0], ra:[0,8,5,0]});
    const A = P({dy:.07, lf:[.24,.07,0], rf:[-.24,.07,0], la:[0,95,5,0], ra:[0,95,5,0]});
    const O = P({dy:-.03, lf:[.38,0,0], rf:[-.38,0,0], la:[0,168,5,0], ra:[0,168,5,0]});
    return [I,A,O,A];}),
  mv('sealjacks','سيل جاك','نط وافتح رجليك، ويديك يتفتحوا ويتسكروا قدامك',['legs','arms'],3,2,{impact:1},()=>{
    const I = P({la:flyClosed, ra:flyClosed});
    const A = P({dy:.07, lf:[.24,.07,0], rf:[-.24,.07,0], la:[0,88,18,40], ra:[0,88,18,40]});
    const O = P({dy:-.04, lf:[.38,0,0], rf:[-.38,0,0], la:flyOpen, ra:flyOpen});
    return [I,A,O,A];}),
  mv('highknees','ركب لفوق','جري في المكان وركبك عالية',['legs','core'],3,2,{impact:1},()=>{
    const A = P({dy:.04, lf:[.12,.42,.24], ra:[60,10,90,0], la:[-25,10,90,0]});
    return [A,M(A)];}),
  mv('fastfeet','خطوات سريعة','انزل شوية، وارفع رجليك بسرعة وهما قراب من الأرض',['legs'],3,1,{impact:1},()=>{
    const f = {dy:-.12, dz:-.04, sp:[22,0,0]};
    return [P({...f, lf:[.18,.09,0], rf:[-.18,0,0], la:[60,15,100,0], ra:[40,15,100,0]}),
            P({...f, lf:[.18,0,0], rf:[-.18,.09,0], la:[40,15,100,0], ra:[60,15,100,0]})];}),
  mv('jumpsquat','سكوات بنطة','انزل سكوات ونط لفوق، وانزل بالراحة على صوابعك',['legs'],3,4,{impact:1,knee:1},()=>{
    const D = P({dy:-.3, dz:-.12, sp:[38,0,0], lf:[.22,0,.02], rf:[-.22,0,.02], la:[-20,10,10,0], ra:[-20,10,10,0]});
    const J = P({dy:.1, lf:[.18,.1,0], rf:[-.18,.1,0], la:[165,15,5,0], ra:[165,15,5,0]});
    return [D,J];}),
  mv('skaters','تزحلق','نطة لجنب على رجل، والتانية تقطع لورا',['legs'],3,4,{impact:1,knee:1},()=>{
    const A = P({dx:.3, dy:-.12, dz:-.03, sp:[30,0,0], lf:[.42,0,0], rf:[.02,.12,-.3], la:[-20,10,10,0], ra:[55,10,10,0]});
    const H = P({dy:.06, lf:[.14,.12,0], rf:[-.14,.12,0], la:[20,10,10,0], ra:[20,10,10,0]});
    return [A,H,M(A),H];}),
  mv('shuffle','شافل لجنب','وطّي، وزحلق لجنب خطوتين، وارجع',['legs'],3,4,{impact:1,knee:1},()=>{
    const A = P({dx:.28, dy:-.16, dz:-.05, sp:[24,0,0], lf:[.5,0,0], rf:[.08,0,0], la:guard, ra:guard});
    const H = P({dx:.1, dy:-.04, lf:[.28,.08,0], rf:[-.04,.08,0], la:guard, ra:guard});
    return [A,H,M(A),M(H)];}),
];
const CUE_F = {
  chairsquat:'الكرسي وراك. اقعدي بالراحة وقومي من غير ما تتسندي بيديك', seatedmarch:'اقعدي على طرف الكرسي وظهرك مستقيم، وارفعي ركبة ركبة',
  dips:'يديك على طرف الكرسي وراك، انزلي بكوعك لورا واطلعي', inclinepush:'يديك على الكرسي، جسمك خط واحد، انزلي بصدرك للكرسي واطلعي',
  stepup:'رجل على الكرسي، اطلعي بيها، وانزلي بالراحة، وبدّلي', curl:'كوعك لاصق في جنبك، ارفعي الشيشة لكتفك ونزليها بالراحة',
  row:'ميلي لقدام بظهر مستقيم، واسحبي الشيش لجنبك', goblet:'شدي الشيشة قدام صدرك وانزلي سكوات',
  rdl:'الشيش قدام رجليك، ميلي لقدام بظهر مستقيم وركبك مرخية، وارجعي', triceps:'شدي الشيشة فوق راسك، نزليها ورا راسك بكوعك وارفعيها',
  wlunge:'الشيش في يديك جنبك، رجل لورا وانزلي، وبدّلي', bcurl:'اوقفي على الحبل، ارفعي يديك لكتفك ونزليهم بالراحة',
  bsquat:'اوقفي على الحبل ويديك عند كتافك، انزلي سكوات واطلعي', brow:'الحبل مربوط قدامك، اسحبيه لصدرك وكوعك لورا',
  bpress:'الحبل مربوط وراك، ادفعي يديك لقدام ورجعيهم بالراحة', pullapart:'الحبل بين يديك قدامك، افتحيه لجنب لين يلمس صدرك',
  rope:'نطات صغيرة على أطراف صوابعك، والحبل يدور من رسغك',
  march:'ارفعي ركبة ركبة، ويديك عكس رجليك', steptouch:'خطوة لجنب، وجيبي الرجل التانية لعندها وصفّقي',
  boxstep:'رجل لقدام، التانية لقدام، ورجّعيهم لورا وحدة وحدة', armswing:'مرجحي يديك لفوق ولورا، وركبك تنزل مع الدقة',
  circles:'افتحي يديك لجنب وارسمي دواير صغيرة', frontraise:'يديك مدودين، ارفعيهم لحد كتافك ونزليهم بالراحة',
  lateralraise:'ارفعي يديك لجنب لحد كتافك ونزليهم بالراحة', chestfly:'يديك على طول كتافك، افتحيهم وسكّريهم قدام صدرك',
  sidebend:'يد لفوق، وميلي بشوية للجنب التاني', twist:'رجليك ثابتين، ولفّي صدرك لجنب وللجنب التاني',
  sideleg:'ارفعي رجلك لجنب بالراحة ورجّعيها', hinge:'يديك ورا راسك، ميلي لقدام بظهر مستقيم وارجعي',
  calf:'اطلعي على أطراف صوابعك وانزلي بالراحة', kneepull:'يديك لفوق، وانتي ترفعي ركبتك اسحبيهم لتحت',
  crosscrunch:'ارفعي ركبتك وجيبي عليها الكوع المعاكس', squat:'انزلي كأنك بتقعدي على كرسي، ثقلك على كعبينك وظهرك مستقيم',
  sumo:'رجليك مفتوحين واسع، انزلي وركبك لبرا', rlunge:'رجّعي رجل لورا وانزلي بشوية، وبدّلي',
  lungepunch:'رجل لورا، وانتي نازلة اضربي لقدام', slunge:'رجليك مفتوحين، ميلي على رجل وانزلي والتانية مدودة',
  punch:'ركبك مرخية، واضربي لقدام يد يد', crosspunch:'لفّي جسمك مع الضربة، وكعبك اللي ورا يطلع شوية',
  uppercut:'انزلي شوية وطلّعي قبضتك لفوق قدام وجهك', uppunch:'ادفعي يد لفوق والتانية عند كتفك، وبدّلي',
  speedbag:'يديك قدام صدرك، ودوريهم على بعض بسرعة', kick:'ارفعي رجلك واركلي لقدام، ويديك قدام وجهك',
  squatpress:'انزلي سكوات، وانتي طالعة ادفعي يديك لفوق', jacks:'نطّي وافتحي رجليك ويديك مع بعض',
  sealjacks:'نطّي وافتحي رجليك، ويديك يتفتحوا ويتسكروا قدامك', fastfeet:'انزلي شوية، وارفعي رجليك بسرعة وهما قراب من الأرض',
  kickback:'ميلي لقدام شوية، وادفعي رجلك لورا ولفوق بالراحة', rest:'نفّسي بالراحة واشربي شوية ماء',
  jumpsquat:'انزلي سكوات ونطّي لفوق، وانزلي بالراحة على صوابعك', shuffle:'وطّي، وزحلقي لجنب خطوتين، وارجعي'
};
const cueFor = m => (S.prefs && S.prefs.sex === 'f' && CUE_F[m.id]) || m.cue;
const REST = {id:'rest', name:'راحة', cue:'نفّس بالراحة واشرب شوية ماء', mus:[], int:0, cycle:4,
  keys:[P({la:[0,12,15,0], ra:[0,12,15,0]}), P({dy:-.012, la:[0,15,15,0], ra:[0,15,15,0]})]};
/* يوم التقوية: الحركات اللي تنفع بالراحة، وكم عدّة في لفة وحدة من الحركة (1، ولا 2 للحركات اللي تبدّل الجنب) */
const STR = {squat:1, sumo:1, rlunge:2, slunge:2, hinge:1, calf:1, sideleg:2, kickback:2,
  chairsquat:1, dips:1, inclinepush:1, stepup:2, curl:1, row:1, goblet:1, rdl:1, triceps:1, wlunge:2,
  bcurl:1, bsquat:1, brow:1, bpress:1, pullapart:1,
  frontraise:1, lateralraise:1, uppunch:2, chestfly:1, kneepull:2, sidecrunch:2, crosscrunch:2};
const MUS = {legs:'رجلين', arms:'ذراعين وكتاف', core:'بطن وجذع'};
const EQ = {chair:'كرسي', weights:'شيش مية', band:'حبل مقاومة', rope:'حبل نط'};
// يطلعوا في صفحة التمرين لو الأداة فيه
const EQ_SAFE = {
  chair: 'الكرسي: ثابت ومن غير عجلات، ومسنود للحيط باش ما يتزحلقش.',
  weights: 'شيش المية: نبداو بشيشة لتر ونص (كيلو ونص تقريباً)، والظهر مستقيم ديما.',
  band: 'حبل المقاومة: نشوفوه قبل كل تمرين لو فيه قطع، ولو مربوط في باب نسكروا الباب كويس.',
  rope: 'حبل النط: مساحة فاضية وسقف عالي، وجزمة رياضة. لو ساكن في شقة، نطّة صغيرة على أطراف الصوابع.'
};
const hasEq = (m, p) => p.eq.includes(m.eq) || (m.eqOpt && p.eq.includes(m.eqOpt));
const LVL = {1:'خفيف', 2:'متوسط', 3:'قوي'};
/* الجهد (MET) لكل مستوى، من Adult Compendium of Physical Activities:
   تمارين خفيفة 3.5، أيروبيك خفيف 5.0، أيروبيك قوي 7.3 */
const MET = {1:3.5, 2:5.0, 3:7.3};

function poseAt(seg, b){
  const keys = seg.move.keys, n = keys.length;
  let ph = ((b - seg.start) / seg.cycle) % 1; if (ph < 0) ph += 1;
  const f = ph * n, i = Math.floor(f) % n, j = (i + 1) % n;
  return lerpPose(keys[i], keys[j], snap(f - Math.floor(f)));
}

/* ---------- المسرح ثلاثي الأبعاد ---------- */
let THREE = null, renderer, scene, camera, rig, ring, shadow, floor, mats = {}, outlineMat, gradMap, stageG;
try { THREE = await import('three'); } catch (e) { THREE = null; }
const stageEl = $('#stage');
const SKIN = '#C98F62';
let look = {look:'long'};

function cssVar(n){ return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function syncColors(){
  if (!rig) return;
  mats.shirt.color.set(cssVar(look.look === 'short' ? '--figure' : '--shirt-f'));
  mats.pants.color.set(cssVar('--pants'));
  mats.shoe.color.set(cssVar('--shoe'));
  mats.chair.color.set(cssVar('--chair'));
  mats.band.color.set(cssVar('--band'));
  mats.rope.color.set(cssVar('--rope'));
  mats.hair.color.set(cssVar('--hair'));
  mats.skin.color.set(SKIN);
  outlineMat.uniforms.c.value.set(cssVar('--outline'));
  floor.material.color.set(cssVar('--floor'));
  ring.material.color.set(cssVar('--accent'));
}

function buildRig(cfg){
  const {shirt, pants, skin, shoe, hair, eye} = mats;
  const guy = cfg.look === 'short';
  const parts = [];
  const mesh = (geo, mat, outline = true) => { const m = new THREE.Mesh(geo, mat); if (outline) parts.push(m); return m; };
  const root = new THREE.Group();
  const pelvis = new THREE.Group(); root.add(pelvis);
  const pm = mesh(new THREE.SphereGeometry(.15, 24, 16), pants); pm.scale.set(guy ? 1.1 : 1.2,.72,.85); pm.position.y = .02; pelvis.add(pm);
  const spine = new THREE.Group(); spine.position.y = .06; pelvis.add(spine);
  const torso = mesh(new THREE.CapsuleGeometry(.13, .26, 8, 20), shirt); torso.position.y = .25; torso.scale.set(guy ? 1.42 : 1.26,1,.78); spine.add(torso);
  const neck = mesh(new THREE.CylinderGeometry(.045,.05,.12,12), skin, false); neck.position.y = .52; spine.add(neck);

  // الوجه مقدّم شوية على الراس باش يبان من تحت الشعر
  const head = new THREE.Group(); head.position.y = .66; spine.add(head);
  const face = mesh(new THREE.SphereGeometry(.105, 28, 20), skin); face.scale.set(guy ? .93 : .88, 1.08, .98); face.position.z = .012; head.add(face);
  const feat = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); head.add(m); return m; };
  for (const s of [1,-1]){
    feat(new THREE.SphereGeometry(.015, 12, 10), eye, s*.035, .014, .11, 1, guy ? 1.15 : 1.35, .6);
    const brow = feat(new THREE.BoxGeometry(.03, .006, .008), hair, s*.036, .046, .106); brow.rotation.z = s * (guy ? -.05 : -.14);
    if (!guy) feat(new THREE.SphereGeometry(.016, 12, 8), mats.blush, s*.055, -.022, .095, 1, .6, .4);
  }
  const smile = feat(new THREE.TorusGeometry(.02, .0045, 6, 16, Math.PI), mats.mouth, 0, -.036, .111); smile.rotation.z = Math.PI;
  // الشعر نص كرة مايلة فوق الراس بس. لو كرة كاملة تلف على الفك وتبان لحية
  const cap = mesh(new THREE.SphereGeometry(.117, 28, 14, 0, Math.PI * 2, 0, Math.PI * .5), hair);
  cap.position.set(0, .005, -.01); cap.rotation.x = -.38; cap.scale.set(guy ? .96 : .98, guy ? .98 : 1.08, 1.02); head.add(cap);
  if (!guy){
    // شعر البنت مفرود لورا، وخصلتين جنب الوجه
    const back = mesh(new THREE.CapsuleGeometry(.1, .2, 6, 16), hair); back.scale.set(1.08, 1, .42); back.position.set(0, -.1, -.095); back.rotation.x = .1; head.add(back);
    for (const s of [1,-1]){ const st = mesh(new THREE.CapsuleGeometry(.028, .1, 6, 10), hair); st.position.set(s*.094, -.03, -.03); st.scale.set(1, 1, .8); head.add(st); }
  }
  const limb = (len, r, m, outline = true) => { const g = mesh(new THREE.CapsuleGeometry(r, Math.max(.01, len - 2*r), 6, 14), m, outline); g.position.y = -len/2; return g; };
  const arm = s => {
    const sh = new THREE.Group(); sh.position.set(s*SHX, SHY, 0); spine.add(sh);
    sh.add(limb(UA, .05, skin));
    const sleeve = mesh(new THREE.CylinderGeometry(.064,.06,.15,16), shirt); sleeve.position.y = -.06; sh.add(sleeve);
    const ball = mesh(new THREE.SphereGeometry(.066,16,12), shirt, false); sh.add(ball);
    const el = new THREE.Group(); el.position.y = -UA; sh.add(el);
    el.add(limb(FA, .043, skin));
    const hand = mesh(new THREE.SphereGeometry(.055,16,12), skin); hand.position.y = -FA - .02; hand.scale.set(.9,1.1,.8); el.add(hand);
    // شيشة مية في اليد، تبان بس في حركات الشيش
    const bottle = new THREE.Group(); bottle.position.set(0, -FA - .02, .02); bottle.rotation.x = Math.PI / 2; el.add(bottle);
    const body = mesh(new THREE.CylinderGeometry(.04, .04, .2, 16), mats.bottle); bottle.add(body);
    const cap = mesh(new THREE.CylinderGeometry(.018, .018, .03, 10), mats.cap); cap.position.y = .115; bottle.add(cap);
    bottle.visible = false;
    return {sh, el, hand, bottle};
  };
  const leg = s => {
    const hip = new THREE.Group(); hip.position.set(s*HIPX, 0, 0); pelvis.add(hip);
    hip.add(limb(L1, .072, pants));
    const knee = new THREE.Group(); knee.position.y = -L1; hip.add(knee);
    knee.add(limb(L2, .056, pants)); knee.add(mesh(new THREE.SphereGeometry(.062,16,12), pants, false));
    const foot = new THREE.Group(); foot.position.y = -L2; knee.add(foot);
    const sh = mesh(new THREE.CapsuleGeometry(.052, .14, 6, 14), shoe); sh.rotation.x = Math.PI/2; sh.scale.set(1,1,.85); sh.position.set(0, -ANK + .045, .05); foot.add(sh);
    return {hip, knee, foot};
  };
  const r = {root, pelvis, spine, lArm:arm(1), rArm:arm(-1), lLeg:leg(1), rLeg:leg(-1)};
  // الخط الأسود حوالين الجسم: نسخة من كل قطعة منفوخة شوية ومقلوبة
  for (const m of parts){ const o = new THREE.Mesh(m.geometry, outlineMat); m.add(o); }
  return r;
}
function setLook(cfg){
  look = cfg;
  if (!THREE || !scene) return;
  if (rig) stageG.remove(rig.root);
  rig = buildRig(cfg); stageG.add(rig.root); syncColors();
}

let _v, _down, _up, _ax, _q, _qx, _qi, _pq, _a, _b;
function legTo(leg, f, s, p){
  _v.set(f[0] - p.dx, ANK + f[1] - (H0 + p.dy), f[2] - p.dz);
  // نحسبوا مكان الرجل من جوا الحوض، حتى لو الحوض لاف ولا مايل
  _v.applyQuaternion(_pq.copy(rig.pelvis.quaternion).invert());
  _v.x -= s * HIPX;
  const D = clamp(_v.length(), .2, L1 + L2 - 1e-3);
  _v.normalize();
  _q.setFromUnitVectors(_down, _v);
  const alpha = Math.acos(clamp((L1*L1 + D*D - L2*L2) / (2*L1*D), -1, 1));
  const inner = Math.acos(clamp((L1*L1 + L2*L2 - D*D) / (2*L1*L2), -1, 1));
  _qx.setFromAxisAngle(_ax, -alpha);
  leg.hip.quaternion.copy(_q).multiply(_qx);
  leg.knee.rotation.set(Math.PI - inner, 0, 0);
  // الرجل تقعد مسطحة على الأرض مهما دارت الساق
  _qi.copy(rig.pelvis.quaternion).multiply(leg.hip.quaternion).multiply(leg.knee.quaternion).invert();
  leg.foot.quaternion.copy(_qi);
}
// اليد تمشي لمكان محدد (على الكرسي): نفس حساب الرجل، بس الكوع يتني لورا
function armIK(a, target){
  _v.set(target[0], target[1], target[2]); stageG.localToWorld(_v); rig.spine.worldToLocal(_v);
  _v.sub(a.sh.position);
  const D = clamp(_v.length(), .1, UA + FA - 1e-3);
  _v.normalize();
  _q.setFromUnitVectors(_down, _v);
  const alpha = Math.acos(clamp((UA*UA + D*D - FA*FA) / (2*UA*D), -1, 1));
  const inner = Math.acos(clamp((UA*UA + FA*FA - D*D) / (2*UA*FA), -1, 1));
  _qx.setFromAxisAngle(_ax, alpha);
  a.sh.quaternion.copy(_q).multiply(_qx);
  a.el.rotation.set(-(Math.PI - inner), 0, 0);
}
function armTo(a, v, s){
  a.sh.rotation.set(-v[0]*D2R, -s*v[3]*D2R, s*v[1]*D2R);
  a.el.rotation.set(-v[2]*D2R, 0, 0);
}
function applyPose(p, beat){
  rig.root.position.set(p.dx, H0 + p.dy, p.dz);
  rig.pelvis.rotation.set(p.bp * D2R, p.tw * D2R, 0);
  rig.spine.rotation.set(p.sp[0]*D2R, p.sp[2]*D2R, -p.sp[1]*D2R);
  armTo(rig.lArm, p.la, 1); armTo(rig.rArm, p.ra, -1);
  if (p.lh || p.rh){
    stageG.updateMatrixWorld(true);
    if (p.lh) armIK(rig.lArm, p.lh);
    if (p.rh) armIK(rig.rArm, p.rh);
  }
  legTo(rig.lLeg, p.lf, 1, p); legTo(rig.rLeg, p.rf, -1, p);
  shadow.position.set(p.dx, .003, p.dz);
  const sc = 1 - clamp(p.dy, 0, .2) * 1.5;
  shadow.scale.set(sc, sc, 1);
}

/* ---------- الأدوات: الكرسي، شيش المية، حبل المقاومة، حبل النط ---------- */
let chair, bandA, bandB, anchor, rope, viewYaw = 0;
function buildEquipment(){
  // الكرسي: مقعدة على طول 47 سم، وظهر من الجنب البعيد على الشخصية
  chair = new THREE.Group();
  const part = (geo, x, y, z) => { const m = new THREE.Mesh(geo, mats.chair); m.position.set(x, y, z); m.add(new THREE.Mesh(geo, outlineMat)); chair.add(m); return m; };
  part(new THREE.BoxGeometry(.44, .04, .42), 0, .45, 0);
  for (const x of [-.19, .19]) for (const z of [-.18, .18]) part(new THREE.CylinderGeometry(.018, .018, .43, 8), x, .215, z);
  part(new THREE.BoxGeometry(.44, .36, .03), 0, .65, -.2);
  for (const x of [-.19, .19]) part(new THREE.CylinderGeometry(.018, .018, .2, 8), x, .54, -.2);
  chair.visible = false; stageG.add(chair);
  // حبل المقاومة: أسطوانة رقيقة نمطوها بين نقطتين كل فريم
  const strand = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8), mats.band); m.visible = false; scene.add(m); return m; };
  bandA = strand(); bandB = strand();
  anchor = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, .06), mats.band); anchor.visible = false; scene.add(anchor);
  // حبل النط: نص دايرة بين اليدين، تدور حوالين الخط اللي بيناتهم
  rope = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 6, 48, Math.PI), mats.rope); rope.visible = false; scene.add(rope);
}
function stretch(m, a, b){
  const len = a.distanceTo(b);
  m.position.copy(a).add(b).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(_up, _v.copy(b).sub(a).normalize());
  // كل ما يتمط يرق شوية
  const r = clamp(.016 - len * .004, .007, .014);
  m.scale.set(r, len, r); m.visible = true;
}
function handPos(arm, out){ return arm.hand.getWorldPosition(out); }
function showEquipment(move, phase){
  const eq = move ? move.eq : null;
  const p = S.prefs || {eq:[]};
  // المسرح يلف بالراحة لين تبان الحركة من جنب
  const target = (move && move.view || 0) * D2R;
  viewYaw += (target - viewYaw) * (reduceMotion ? 1 : .08);
  stageG.rotation.y = viewYaw;
  chair.visible = eq === 'chair';
  if (chair.visible){
    const z = move.chair;
    chair.position.set(0, 0, z);
    chair.rotation.y = z < 0 ? 0 : Math.PI; // الظهر ديما في الجنب البعيد
  }
  const bottles = eq === 'weights' || (move && move.eqOpt === 'weights' && p.eq.includes('weights'));
  rig.lArm.bottle.visible = rig.rArm.bottle.visible = !!bottles;
  stageG.updateMatrixWorld(true);
  bandA.visible = bandB.visible = anchor.visible = false;
  if (eq === 'band'){
    const hl = handPos(rig.lArm, _a), hr = handPos(rig.rArm, _b);
    if (move.band === 'hands') stretch(bandA, hl, hr);
    else if (move.band === 'feet'){
      const fl = rig.lLeg.foot.getWorldPosition(new THREE.Vector3()); fl.y = .02;
      const fr = rig.rLeg.foot.getWorldPosition(new THREE.Vector3()); fr.y = .02;
      stretch(bandA, fl, hl); stretch(bandB, fr, hr);
    } else {
      const an = stageG.localToWorld(new THREE.Vector3(0, 1.05, move.band === 'front' ? 1.05 : -.9));
      anchor.position.copy(an); anchor.visible = true;
      stretch(bandA, an, hl); stretch(bandB, an, hr);
    }
  }
  rope.visible = eq === 'rope';
  if (rope.visible){
    const hl = handPos(rig.lArm, _a), hr = handPos(rig.rArm, _b);
    const mid = hl.clone().add(hr).multiplyScalar(.5);
    rope.position.copy(mid);
    // نص الدايرة طرفينها في اليدين، ويدور: تحت الرجلين بالزبط وقت النطة
    _q.setFromUnitVectors(_ax, _v.copy(hl).sub(hr).normalize());
    _qx.setFromAxisAngle(_ax, Math.PI * 2 * phase);
    rope.quaternion.copy(_q).multiply(_qx);
    rope.scale.set(hl.distanceTo(hr) / 2, 1.0, 1.0);
  }
}

function fitCamera(){
  const w = stageEl.clientWidth, h = stageEl.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const half = Math.tan(camera.fov * D2R / 2);
  const dist = Math.max(1.08 / half, .95 / (half * camera.aspect));
  // الكاميرا مايلة شوية باش الحركات اللي لقدام (ركلة، بوكس، سكوات) يبانوا
  camDist = dist;
  aimCamera();
  camera.updateProjectionMatrix();
}
// لما يطلع على الكرسي، الكاميرا تطلع معاه وترجع لورا شوية باش راسه ما يطلعش برا
let camDist = 4, camLift = 0;
function aimCamera(){
  const yaw = 24 * D2R, d = camDist * (1 + camLift * .35);
  camera.position.set(Math.sin(yaw) * d, 1.25 + camLift, Math.cos(yaw) * d);
  camera.lookAt(0, .86 + camLift * .8, 0);
}

if (THREE){
  try {
    renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    stageEl.appendChild(renderer.domElement);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(32, 1, .1, 50);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x9098a8, 1.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.9); key.position.set(2.5, 4, 3); scene.add(key);
    // ثلاث درجات ظل بس: تبان أوضح على الموبايل من الظل الناعم
    gradMap = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
    gradMap.minFilter = gradMap.magFilter = THREE.NearestFilter; gradMap.needsUpdate = true;
    const toon = () => new THREE.MeshToonMaterial({gradientMap:gradMap});
    mats = {shirt:toon(), pants:toon(), skin:toon(), shoe:toon(), hair:toon(), eye:new THREE.MeshBasicMaterial({color:0x15110f}),
      blush:new THREE.MeshBasicMaterial({color:0xE58C7C, transparent:true, opacity:.55}), mouth:new THREE.MeshBasicMaterial({color:0x6E322B})};
    mats.hair.side = THREE.DoubleSide;
    mats.chair = toon(); mats.band = toon(); mats.rope = toon(); mats.cap = toon();
    mats.bottle = new THREE.MeshToonMaterial({gradientMap:gradMap, color:0xA9DDF0, transparent:true, opacity:.8});
    mats.cap.color.set(0x2F6FB5);
    outlineMat = new THREE.ShaderMaterial({
      uniforms:{c:{value:new THREE.Color(0x101218)}, w:{value:.011}},
      vertexShader:'uniform float w; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); mv.xyz += n * w; gl_Position = projectionMatrix * mv; }',
      fragmentShader:'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); }',
      side:THREE.BackSide
    });
    floor = new THREE.Mesh(new THREE.CircleGeometry(1.05, 72), new THREE.MeshBasicMaterial());
    floor.rotation.x = -Math.PI/2; scene.add(floor);
    ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.05, 96), new THREE.MeshBasicMaterial({transparent:true, opacity:0, depthWrite:false}));
    ring.rotation.x = -Math.PI/2; ring.position.y = .002; scene.add(ring);
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'); const gr = g.createRadialGradient(64,64,4,64,64,64);
    gr.addColorStop(0,'rgba(0,0,0,.32)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0,0,128,128);
    shadow = new THREE.Mesh(new THREE.PlaneGeometry(.9,.6), new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c), transparent:true, depthWrite:false}));
    shadow.rotation.x = -Math.PI/2;
    // المسرح: الشخصية والكرسي وظلها مع بعض، باش نلفوهم مع بعض
    stageG = new THREE.Group(); scene.add(stageG); stageG.add(shadow);
    _v = new THREE.Vector3(); _down = new THREE.Vector3(0,-1,0); _up = new THREE.Vector3(0,1,0); _ax = new THREE.Vector3(1,0,0);
    _q = new THREE.Quaternion(); _qx = new THREE.Quaternion(); _qi = new THREE.Quaternion(); _pq = new THREE.Quaternion();
    _a = new THREE.Vector3(); _b = new THREE.Vector3();
    setLook(look);
    buildEquipment();
    new ResizeObserver(fitCamera).observe(stageEl);
    fitCamera();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncColors);
    new MutationObserver(syncColors).observe(document.documentElement, {attributes:true, attributeFilter:['data-theme','class','style']});
  } catch (e) { rig = null; }
}
if (!rig){
  const d = document.createElement('div'); d.className = 'stage-fallback';
  d.textContent = 'المتصفح هذا ما يعرضش الشخصية ثلاثية الأبعاد. التمرين يخدم عادي بالأسماء والعدّ.';
  stageEl.appendChild(d);
}

/* ---------- الصوت ---------- */
const A = {ctx:null, master:null, noise:null};
function audio(){
  if (!A.ctx){
    const C = window.AudioContext || window.webkitAudioContext;
    A.ctx = new C();
    A.master = A.ctx.createGain(); A.master.gain.value = .9; A.master.connect(A.ctx.destination);
    A.noise = A.ctx.createBuffer(1, A.ctx.sampleRate, A.ctx.sampleRate);
    const d = A.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return A.ctx;
}
function kick(t, v = .9){
  const o = A.ctx.createOscillator(), g = A.ctx.createGain();
  o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .35);
  o.connect(g).connect(A.master); o.start(t); o.stop(t + .4);
}
function hiss(t, dur, type, freq, vol){
  const s = A.ctx.createBufferSource(); s.buffer = A.noise;
  const f = A.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = A.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f).connect(g).connect(A.master); s.start(t); s.stop(t + dur + .02);
}

/* ---------- الدقات: كل أغنية عندها قائمة بوقت كل دقة فيها ---------- */
function beatTime(tr, b){
  const B = tr.beats, n = B.length;
  if (b <= 0) return B[0] + b * (B[1] - B[0]);
  if (b >= n - 1) return B[n-1] + (b - n + 1) * (B[n-1] - B[n-2]);
  const i = Math.floor(b); return B[i] + (b - i) * (B[i+1] - B[i]);
}
function timeBeat(tr, t){
  const B = tr.beats, n = B.length;
  if (t <= B[0]) return (t - B[0]) / (B[1] - B[0]);
  if (t >= B[n-1]) return n - 1 + (t - B[n-1]) / (B[n-1] - B[n-2]);
  let lo = 0, hi = n - 1;
  while (hi - lo > 1){ const m = (lo + hi) >> 1; if (B[m] <= t) lo = m; else hi = m; }
  return lo + (t - B[lo]) / (B[hi] - B[lo]);
}
function medianPeriod(B){
  const d = []; for (let i = 1; i < B.length; i++) d.push(B[i] - B[i-1]);
  d.sort((a, b) => a - b); return d[d.length >> 1] || .5;
}

/* ---------- تحليل الأغنية: السرعة، الدقات وحدة وحدة، بداية المازورة، والعلو ---------- */
function analyzeBuffer(buf){
  const sr = buf.sampleRate, n = buf.length;
  const c0 = buf.getChannelData(0), c1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : null;
  const fps = 100, hop = Math.floor(sr / fps), F = Math.floor(n / hop);
  const eAll = new Float32Array(F), eLow = new Float32Array(F);
  const a = 1 - Math.exp(-2 * Math.PI * 150 / sr);
  let lp = 0;
  for (let f = 0; f < F; f++){
    let s1 = 0, s2 = 0; const st = f * hop;
    for (let i = st; i < st + hop; i++){
      const x = c1 ? (c0[i] + c1[i]) * .5 : c0[i];
      lp += a * (x - lp); s1 += x * x; s2 += lp * lp;
    }
    eAll[f] = Math.sqrt(s1 / hop); eLow[f] = Math.sqrt(s2 / hop);
  }
  // وين الصوت يعلى فجأة (ضربة)، والباص وزنه أكثر
  const on = new Float32Array(F), bass = new Float32Array(F);
  for (let f = 1; f < F; f++){
    const d1 = Math.log(1e-4 + eLow[f]) - Math.log(1e-4 + eLow[f-1]);
    const d2 = Math.log(1e-4 + eAll[f]) - Math.log(1e-4 + eAll[f-1]);
    bass[f] = Math.max(0, d1) * (eLow[f] + 1e-3);
    on[f] = Math.max(0, d1) * .6 + Math.max(0, d2) * .4;
  }
  const pre = new Float64Array(F + 1); for (let f = 0; f < F; f++) pre[f+1] = pre[f] + on[f];
  const o2 = new Float32Array(F), W = 25;
  for (let f = 0; f < F; f++){
    const lo = Math.max(0, f - W), hi = Math.min(F, f + W + 1);
    o2[f] = Math.max(0, on[f] - (pre[hi] - pre[lo]) / (hi - lo));
  }
  // 1) السرعة العامة بالـautocorrelation، ونميلوا للسرعات اللي تنفع للتمرين
  const minL = Math.floor(fps * 60 / 185), maxL = Math.ceil(fps * 60 / 65);
  const ac = new Float64Array(maxL * 2 + 2);
  for (let L = minL - 1; L <= maxL * 2 + 1 && L < F; L++){
    let s = 0; for (let f = 0; f + L < F; f++) s += o2[f] * o2[f + L];
    ac[L] = s / Math.max(1, F - L);
  }
  let best = minL, bestS = -1;
  for (let L = minL; L <= maxL; L++){
    const bpm = 60 * fps / L;
    const w = Math.exp(-.5 * Math.pow(Math.log2(bpm / 120) / .8, 2));
    const s = (ac[L] + .5 * ac[2 * L]) * w;
    if (s > bestS){ bestS = s; best = L; }
  }
  const y0 = ac[best-1], y1 = ac[best], y2 = ac[best+1], den = y0 - 2*y1 + y2;
  const lag = best + (den !== 0 ? clamp((y0 - y2) / (2 * den), -.5, .5) : 0);
  let bpm = 60 * fps / lag;
  while (bpm < 80) bpm *= 2;
  while (bpm > 175) bpm /= 2;

  // 2) نتبعوا الدقات وحدة وحدة (dynamic programming، Ellis 2007)،
  //    باش لو الأغنية تسرع ولا تبطّأ، الحركة تتبعها
  let sd = 0; for (let f = 0; f < F; f++) sd += o2[f] * o2[f]; sd = Math.sqrt(sd / F) || 1;
  const track = per => {
    const lo = Math.max(2, Math.round(per * .5)), hi = Math.round(per * 2), TIGHT = 100;
    const pen = new Float32Array(hi + 1); for (let d = lo; d <= hi; d++) pen[d] = -TIGHT * Math.pow(Math.log(d / per), 2);
    const C = new Float32Array(F), Bk = new Int32Array(F).fill(-1);
    for (let t = 0; t < F; t++){
      let bv = -1e9, bi = -1;
      for (let d = lo; d <= hi && t - d >= 0; d++){ const v = C[t-d] + pen[d]; if (v > bv){ bv = v; bi = t - d; } }
      const ot = o2[t] / sd;
      if (bi >= 0 && bv > 0){ C[t] = ot + bv; Bk[t] = bi; } else C[t] = ot;
    }
    let end = F - 1, ev = -1e9;
    for (let t = Math.max(0, F - Math.round(per)); t < F; t++) if (C[t] > ev){ ev = C[t]; end = t; }
    const fr = []; for (let t = end; t >= 0; t = Bk[t]) fr.push(t); fr.reverse();
    // ننعّموا الرجفة الصغيرة (10 ميلي) بخط مستقيم على كل 9 دقات
    const sm = fr.map((_, k) => {
      const a0 = Math.max(0, k - 4), a1 = Math.min(fr.length - 1, k + 4);
      let sx = 0, sy = 0, sxx = 0, sxy = 0, m = 0;
      for (let j = a0; j <= a1; j++){ sx += j; sy += fr[j]; sxx += j*j; sxy += j*fr[j]; m++; }
      const sl = (m * sxy - sx * sy) / ((m * sxx - sx * sx) || 1), ic = (sy - sl * sx) / m;
      return ic + sl * k;
    });
    // نكمّلوا الدقات قبل أول وحدة (المقدمة الهادية) وبعد آخر وحدة
    const p0 = sm.length > 1 ? sm[1] - sm[0] : per;
    while (sm.length && sm[0] - p0 >= 0) sm.unshift(sm[0] - p0);
    const p1 = sm.length > 1 ? sm[sm.length-1] - sm[sm.length-2] : per;
    while (sm.length && sm[sm.length-1] + p1 < F) sm.push(sm[sm.length-1] + p1);
    // 3) نلقوا «واحد» متاع المازورة: الباص يضرب أقوى في أول كل أربع دقات
    const hit = fpos => { const k = Math.round(fpos); let m = 0; for (let j = k - 2; j <= k + 2; j++) if (j >= 0 && j < F) m = Math.max(m, bass[j]); return m; };
    let bk = 0, bs = -1;
    for (let k = 0; k < 4; k++){ let s = 0; for (let j = k; j < sm.length; j += 4) s += hit(sm[j]); if (s > bs){ bs = s; bk = k; } }
    return sm.slice(bk).map(x => x / fps);
  };
  const energyAt = (t0, t1) => {
    const fa = clamp(Math.floor(t0 * fps), 0, F - 1), fb = clamp(Math.ceil(t1 * fps), fa + 1, F);
    let s = 0; for (let f = fa; f < fb; f++) s += eAll[f]; return s / (fb - fa);
  };
  const tr = {duration: buf.duration, energyAt, beats: track(fps * 60 / bpm)};
  tr.period = medianPeriod(tr.beats);
  // زرّين «بطّئ» و«سرّع» يعاودوا يتبعوا الدقات بنص السرعة ولا ضعفها
  tr.retrack = factor => { tr.beats = track(tr.period * factor * fps); tr.period = medianPeriod(tr.beats); };
  return tr;
}

/* ---------- تركيب التمرين ---------- */
function rules(p){
  const older = p.age === '55', medical = p.heart || p.preg;
  const noImpact = p.nojump || older || medical || p.knee;
  const cap = (p.level === 'new' || older || medical) ? 2 : 3;
  // الحركة تطلع بس لو عنده أداتها
  return {cap, noImpact, medical, ok: m => m.int <= cap && !(noImpact && m.impact) && !(p.knee && m.knee) && !(p.back && m.back) && (!m.eq || p.eq.includes(m.eq))};
}
// الحركة اللي طلعت قبل تقل فرصتها بزاف، باش التمرين ما يتعاودش
function pick(pool, ctx){
  let c = pool.filter(m => !ctx.recent.includes(m.id)); if (!c.length) c = pool;
  // حركات الأدوات ياخذوا فرصة أكبر، لأنه حطها عنده باش يستعملها
  const w = c.map(m => ((ctx.focus !== 'full' && m.mus.includes(ctx.focus)) ? 4 : 1) * (m.eq ? ctx.eqBoost || 1 : 1) / (1 + 3 * (ctx.uses[m.id] || 0)));
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < c.length; i++){ r -= w[i]; if (r <= 0) return c[i]; }
  return c[c.length - 1];
}
function pickLevel(pool, lv, ctx){
  for (let t = lv; t >= 1; t--){ const c = pool.filter(m => m.int === t); if (c.length) return pick(c, ctx); }
  return pick(pool, ctx);
}
/* ---------- التدرج من أسبوع لأسبوع ----------
   step يطلع لو قال «سهل»، ولا تمرن مرتين ولا أكثر الأسبوع اللي فات من غير «صعب». وينزل لو قال «صعب».
   الكارديو: جزء أكبر من الأغنية يجي بحركات قوية. التقوية: عدّات أكثر، وبعدها دورات أكثر، وراحة أقصر. */
function load(k, d){ try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return MEM[k] ?? d; } }
function save(k, v){ MEM[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
const MEM = {};
function weekOf(d){ const x = new Date(d); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.toLocaleDateString('en-CA'); }
function progress(){
  const p = load('daqqa-prog', {step:0, week:'', note:''});
  const wk = weekOf(new Date());
  if (p.week !== wk){
    if (p.week){
      const last = load('daqqa-hist', []).filter(h => weekOf(h.date) === p.week);
      const lastRpe = last.length ? last[last.length - 1].rpe : null;
      if (last.length >= 2 && lastRpe !== 'hard'){ p.step = Math.min(4, p.step + 1); p.note = 'الأسبوع اللي فات تمرنت ' + last.length + ' مرات، فزدنا شوية.'; }
      else p.note = '';
    }
    p.week = wk; save('daqqa-prog', p);
  }
  return p;
}
function strengthThisWeek(){ const wk = weekOf(new Date()); return load('daqqa-hist', []).filter(h => h.type === 'strength' && weekOf(h.date) === wk).length; }

function mainLevels(track, startBeat, n, cap, step = 0){
  let lv;
  if (track.kind === 'beat'){
    const pat = [2,2,3,2,3,1,2,3,3,2];
    const sh = step >= 2 ? 1 : step <= -1 ? -1 : 0;
    lv = Array.from({length:n}, (_, i) => clamp(pat[i % pat.length] + sh, 1, 3));
  } else {
    const e = Array.from({length:n}, (_, i) => track.energyAt(beatTime(track, startBeat + i * 32), beatTime(track, startBeat + (i + 1) * 32)));
    const s = [...e].sort((x, y) => x - y);
    // كل درجة تخلي جزء أكبر من الأغنية قوي
    const lo = clamp(.3 - .05 * step, .1, .5), hi = clamp(.7 - .08 * step, .4, .9);
    const q1 = s[Math.floor(lo * (n - 1))], q2 = s[Math.ceil(hi * (n - 1))];
    lv = e.map(x => n < 3 ? 2 : x <= q1 ? 1 : x >= q2 ? 3 : 2);
  }
  return lv.map(x => Math.min(x, cap));
}
function buildPlan(track, prefs){
  const per = track.period;
  const total = Math.max(16, timeBeat(track, track.duration) | 0);
  const half = 60 / per > 142; // الأغاني السريعة: كل خطوة تاخذ دقتين
  const r = rules(prefs);
  const usable = MOVES.filter(m => r.ok(m) && !m.slow);
  const warmPool = usable.filter(m => m.warm), coolPool = usable.filter(m => m.cool);
  const segs = [], ctx = {recent:[], uses:{}, focus:prefs.focus, eqBoost:2};
  let b = 0, streak3 = 0;
  const push = (move, beats, phase) => {
    segs.push({start:b, beats, move, phase, cycle: move.cycle * (half ? 2 : 1)});
    b += beats; ctx.recent.unshift(move.id); ctx.recent.length = Math.min(ctx.recent.length, 4);
    ctx.uses[move.id] = (ctx.uses[move.id] || 0) + 1;
  };
  // التسخين والتبريد يطولوا مع طول التمرين، لحد 5 دقايق كل واحد (ACSM)
  const secs = beatTime(track, total) - beatTime(track, 0);
  const warmS = clamp(secs * .15, 36, 300), coolS = clamp(secs * .12, 28, 300);
  // كل حركة حوالي 30 ثانية (مضاعفات 16 دقة باش تبدا على أول المازورة).
  // أقل من هكي الحركات يتبدلوا قبل ما الواحد يفهمها ويدير منها كم عدّة
  const SEG = Math.max(32, Math.round(32 / per / 16) * 16);
  const WL = SEG, CL = SEG;
  const warmN = Math.max(1, Math.round(warmS / (WL * per))), coolN = Math.max(1, Math.round(coolS / (CL * per)));
  const mainN = Math.floor((total - warmN * WL - coolN * CL) / SEG);
  if (mainN < 1){
    const n = Math.max(1, Math.floor(total / 32));
    for (let i = 0; i < n; i++) push(pick(i < n / 2 ? warmPool : coolPool, ctx), 32, i < n / 2 ? 'warm' : 'cool');
  } else {
    for (let i = 0; i < warmN; i++) push(pick(warmPool, ctx), WL, 'warm');
    const levels = mainLevels(track, b, mainN, r.cap, progress().step);
    for (let i = 0; i < mainN; i++){
      let lv = levels[i];
      if (streak3 >= 2 && lv === 3) lv = 2; // بعد حركتين قويات ورا بعض، وحدة أخف باش يرتاح
      const m = pickLevel(usable, lv, ctx);
      streak3 = m.int === 3 ? streak3 + 1 : 0;
      push(m, SEG, 'main');
    }
    for (let i = 0; i < coolN; i++) push(pick(coolPool, ctx), CL, 'cool');
  }
  const last = segs[segs.length - 1];
  last.beats += Math.max(0, total - b);
  addPreps(segs, per, prefs);
  const endBeat = last.start + last.beats;
  const endTime = Math.min(track.duration, beatTime(track, endBeat));
  return {segs, endBeat, endTime, half, medical: r.medical, unique: new Set(segs.filter(x => x.phase !== 'prep').map(x => x.move.id)).size};
}
/* ---------- التجهيز: قبل أي أداة جديدة، حوالي 10 ثواني يجيبها ويحطها في مكانها ----------
   الشخصية توقف ترتاح، والأداة تبان في مكانها، والشاشة تقول شن يجيب ووين يحطها. */
const PREP_CUE = {
  'chair:b': ['جيب كرسي ثابت وحطه وراك', 'جيبي كرسي ثابت وحطيه وراك'],
  'chair:f': ['جيب كرسي ثابت وحطه قدامك', 'جيبي كرسي ثابت وحطيه قدامك'],
  'weights:': ['شد شيشة مية في كل يد', 'شدي شيشة مية في كل يد'],
  'band:feet': ['اوقف على نص حبل المقاومة وشد طرفاته', 'اوقفي على نص حبل المقاومة وشدي طرفاته'],
  'band:front': ['اربط الحبل في باب قدامك على طول صدرك', 'اربطي الحبل في باب قدامك على طول صدرك'],
  'band:back': ['اربط الحبل في باب وراك على طول صدرك', 'اربطي الحبل في باب وراك على طول صدرك'],
  'band:hands': ['شد الحبل بين يديك قدامك', 'شدي الحبل بين يديك قدامك'],
  'rope:': ['شد حبل النط، وشوف المساحة حواليك فاضية', 'شدي حبل النط، وشوفي المساحة حواليك فاضية'],
};
// الأداة اللي الحركة تحتاجها، ووين تقعد (الكرسي وراه ولا قدامه، الحبل وين مربوط)
function eqKey(m, prefs){
  const e = m.eq || (m.eqOpt && prefs.eq.includes(m.eqOpt) ? m.eqOpt : null);
  if (!e) return null;
  return e + ':' + (e === 'chair' ? (m.chair < 0 ? 'b' : 'f') : e === 'band' ? m.band : '');
}
function prepMove(m, key, prefs){
  const [e] = key.split(':');
  return {...REST, id:'prep', name:'جهّز: ' + EQ[e], cue: PREP_CUE[key][prefs.sex === 'f' ? 1 : 0],
    eq: m.eq, eqOpt: m.eqOpt, chair: m.chair, band: m.band, view: m.view, ropeOff: .5, prepFor: e};
}
function addPreps(segs, per, prefs){
  const PB = Math.max(8, Math.round(10 / per / 4) * 4);
  // الأداة اللي جابها مرة تقعد عنده؛ نجهزوا بس لو أداة جديدة ولا مكانها تبدل (الكرسي من ورا لقدام مثلاً)
  const ready = {};
  for (let i = 0; i < segs.length; i++){
    const s = segs[i];
    if (s.phase === 'rest') continue;
    const key = eqKey(s.move, prefs);
    if (key && ready[key.split(':')[0]] !== key){
      const prev = segs[i - 1];
      const move = prepMove(s.move, key, prefs);
      if (prev && prev.phase === 'rest'){
        // الراحة اللي قبلها تولي تجهيز
        Object.assign(prev, {move, phase:'prep', beats: prev.beats});
      } else if (prev && prev.beats - PB >= 16){
        // ناخذوا آخر 10 ثواني من الحركة اللي قبلها
        prev.beats -= PB;
        segs.splice(i, 0, {start: prev.start + prev.beats, beats: PB, move, phase:'prep', cycle:4});
        i++;
      } else {
        // في البداية: ناخذوا أول 10 ثواني من الحركة نفسها
        segs.splice(i, 0, {start: s.start, beats: PB, move, phase:'prep', cycle:4});
        s.start += PB; s.beats -= PB;
        i++;
      }
    }
    if (key) ready[key.split(':')[0]] = key;
  }
}
// حرق الجسم وهو مرتاح في الدقيقة (Mifflin-St Jeor). 1 MET = الحرق وهو مرتاح، فالحركة تحرق MET × هذا.
// الطول متوسط تقريبي حسب الجنس، والعمر نص الفترة اللي اختارها
const DEF_KG = {m:78, f:68}, DEF_CM = {m:172, f:160}, AGE_MID = {u18:16, '18':28, '40':47, '55':60};
function restPerMin(p){
  const kg = p.kg || DEF_KG[p.sex], age = AGE_MID[p.age] || 28;
  return (10 * kg + 6.25 * DEF_CM[p.sex] - 5 * age + (p.sex === 'm' ? 5 : -161)) / 1440;
}
function buildStrength(track, prefs){
  const per = track.period, r = rules(prefs), step = progress().step;
  const total = Math.max(32, timeBeat(track, track.duration) | 0);
  const secs = beatTime(track, total) - beatTime(track, 0);
  // العدّة تاخذ حوالي 2.5 لـ3 ثواني: نص نزول ونص طلوع
  const repBeats = clamp(Math.round(2.6 / per / 2) * 2, 4, 8);
  const base = {new:{sets:1, reps:10}, mid:{sets:2, reps:12}, pro:{sets:3, reps:12}}[prefs.level] || {sets:2, reps:12};
  let reps = clamp(base.reps + 2 * step, 8, 15);
  let sets = clamp(base.sets + (step >= 3 ? 1 : 0), 1, 3);
  if (r.medical || prefs.age === '55'){ reps = Math.min(reps, 12); sets = Math.min(sets, 2); }
  // دورة: كل حركة مرة وراحة قصيرة، وبعدها الدورة كاملة تتعاود (عدد الدورات = المجموعات)
  const restS = clamp(30 - 3 * step, 15, 45), restBeats = Math.max(4, Math.round(restS / per / 2) * 2);
  const roundRest = Math.max(restBeats, Math.round(60 / per / 2) * 2);
  const usable = MOVES.filter(m => r.ok(m));
  const warmPool = usable.filter(m => m.warm && !m.slow), coolPool = usable.filter(m => m.cool && !m.slow);
  const strPool = usable.filter(m => STR[m.id]);
  const segs = [], ctx = {recent:[], uses:{}, focus:prefs.focus, eqBoost:3};
  let b = 0;
  const push = seg => { segs.push({start:b, ...seg}); b += seg.beats; };
  const pushMove = (move, beats, phase) => {
    push({beats, move, phase, cycle:move.cycle}); ctx.recent.unshift(move.id); ctx.recent.length = Math.min(4, ctx.recent.length); ctx.uses[move.id] = (ctx.uses[move.id] || 0) + 1;
  };
  const warmS = clamp(secs * .15, 90, 300), coolS = clamp(secs * .08, 45, 240);
  const warmN = Math.max(1, Math.round(warmS / (32 * per))), coolN = Math.max(1, Math.round(coolS / (32 * per)));
  for (let i = 0; i < warmN; i++) pushMove(pick(warmPool, ctx), 32, 'warm');
  const mainBeats = total - b - coolN * 32;
  const perEx = reps * repBeats + restBeats;
  let rounds = sets, E = Math.floor(mainBeats / (rounds * perEx));
  while (E < 3 && rounds > 1){ rounds--; E = Math.floor(mainBeats / (rounds * perEx)); }
  E = Math.max(1, E);
  const order = prefs.focus === 'full' ? ['legs','arms','core'] : [prefs.focus, ...['legs','arms','core'].filter(g => g !== prefs.focus)].flatMap((g, i, a) => i === 0 ? [] : [a[0], g]);
  const chosen = [];
  for (let k = 0; k < E; k++){
    const g = order[k % order.length];
    let pool = strPool.filter(m => m.mus.includes(g) && !chosen.includes(m));
    if (!pool.length) pool = strPool.filter(m => !chosen.includes(m));
    if (!pool.length) pool = strPool;
    chosen.push(pick(pool, ctx));
  }
  for (let rd = 1; rd <= rounds; rd++){
    chosen.forEach((m, k) => {
      const rpc = STR[m.id], cycle = repBeats * rpc;
      push({beats:Math.ceil(reps / rpc) * cycle, move:m, phase:'set', cycle, rpc, reps, setNo:rd, sets:rounds, str:true});
      const lastOfRound = k === chosen.length - 1;
      if (!(lastOfRound && rd === rounds)) push({beats: lastOfRound ? roundRest : restBeats, move:REST, phase:'rest', cycle:4});
    });
  }
  const exercises = chosen.length;
  sets = rounds;
  const coolLeft = Math.max(1, Math.round((total - b) / 32));
  for (let i = 0; i < coolLeft; i++) pushMove(pick(coolPool, ctx), 32, 'cool');
  const last = segs[segs.length - 1];
  last.beats = Math.max(8, last.beats + (total - b));
  addPreps(segs, per, prefs);
  const endBeat = last.start + last.beats;
  return {segs, endBeat, endTime: Math.min(track.duration, beatTime(track, endBeat)), half:false, medical:r.medical,
    unique: exercises, strength:true, reps, sets, restS};
}
// في يوم التقوية الأغنية تتعاود لين يكمل الوقت اللي اختاره
function loopTrack(base, secs){
  const n = Math.ceil(secs / base.duration), beats = [];
  for (let k = 0; k < n; k++) for (const t of base.beats){ const x = t + k * base.duration; if (x <= secs + base.period) beats.push(x); }
  return {kind:'song', loop:true, name:base.name, period:base.period, beats, duration:secs, energyAt:base.energyAt};
}

/* هدف اليوم (منظمة الصحة العالمية 2020): الكبار 150 لـ300 دقيقة حركة متوسطة في الأسبوع، يعني 30 دقيقة في 5 أيام.
   تحت 18: 60 دقيقة كل يوم. دقيقة الحركة القوية تتحسب بدقيقتين. */
const dayGoal = p => p.age === 'u18' ? 60 : 30;
function creditUntil(t){
  const {plan, track} = S; let m = 0;
  for (const s of plan.segs){
    const a = beatTime(track, s.start), z = Math.min(beatTime(track, s.start + s.beats), plan.endTime);
    const w = s.phase === 'rest' || s.phase === 'prep' ? 0 : s.str ? 1 : s.move.int === 3 ? 2 : 1;
    m += clamp(Math.min(t, z) - a, 0, z - a) / 60 * w;
  }
  return m;
}
const todayKey = () => new Date().toLocaleDateString('en-CA');
let memDay = {date:'', min:0};
function dayMinutes(){
  try { const d = JSON.parse(localStorage.getItem('daqqa-today') || '{}'); if (d.date === todayKey()) return d.min; return 0; }
  catch (e) { return memDay.date === todayKey() ? memDay.min : 0; }
}
function addDay(m){
  const v = dayMinutes() + m; memDay = {date:todayKey(), min:v};
  try { localStorage.setItem('daqqa-today', JSON.stringify(memDay)); } catch (e) {}
  return v;
}
function kcalUntil(t){
  const {plan, track} = S, rest = restPerMin(S.prefs);
  let k = 0;
  for (const s of plan.segs){
    const a = beatTime(track, s.start), z = Math.min(beatTime(track, s.start + s.beats), plan.endTime);
    const dt = clamp(Math.min(t, z) - a, 0, z - a);
    // الراحة بين المجموعات حوالي 1.5 MET، ومجموعات التقوية 3.5 MET (resistance training، 8-15 عدّة)
    const met = s.phase === 'rest' || s.phase === 'prep' ? 1.5 : s.str ? 3.5 : s.move.met || MET[s.move.int];
    k += met * rest * dt / 60;
  }
  return k;
}

/* ---------- حالة التطبيق ---------- */
const S = {prefs:null, file:null, fileKey:null, buffer:null, track:null, plan:null};
const W = {phase:'off', startAt:0, src:null, sched:null, segIdx:-1, beatIdx:null, wake:null, nextSoon:null, kcalShown:-1};
const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const show = id => { for (const s of ['setup','analyzing','plan','done']) $('#' + s).hidden = s !== id; };
const form = $('#form');

function readPrefs(){
  const f = new FormData(form);
  const kg = +f.get('weight');
  return {focus:f.get('focus'), age:f.get('age'), level:f.get('level'), knee:!!f.get('knee'), back:!!f.get('back'),
    heart:!!f.get('heart'), preg:!!f.get('preg'), nojump:!!f.get('nojump'), music:f.get('music'), bpm:+f.get('bpm'), mins:+f.get('mins'),
    sex:f.get('sex') === 'm' ? 'm' : 'f', out:f.get('out'), type:f.get('type') === 'strength' ? 'strength' : 'cardio', smins:+f.get('smins') || 15, kg: kg >= 30 && kg <= 200 ? kg : 0, eq:f.getAll('eq')};
}
function savePrefs(){ try { localStorage.setItem('daqqa-prefs', JSON.stringify(readPrefs())); } catch (e) {} }
function loadPrefs(){
  try {
    const p = JSON.parse(localStorage.getItem('daqqa-prefs') || 'null'); if (!p) return;
    for (const k of ['focus','age','level','music','bpm','mins','sex','out','type','smins']){
      const el = form.querySelector(`input[name="${k}"][value="${p[k]}"]`); if (el) el.checked = true;
    }
    for (const k of ['knee','back','heart','preg','nojump']){ const el = form.querySelector(`input[name="${k}"]`); if (el) el.checked = !!p[k]; }
    for (const el of form.querySelectorAll('input[name="eq"]')) el.checked = (p.eq || []).includes(el.value);
    if (p.kg) $('#weight').value = p.kg;
  } catch (e) {}
}
function syncMusic(){
  const song = form.querySelector('input[name="music"]:checked').value === 'song';
  const str = form.querySelector('input[name="type"]:checked').value === 'strength';
  $('#songOpts').hidden = !song; $('#beatOpts').hidden = song;
  $('#strOpts').hidden = !str; $('#beatMins').hidden = str;
  const n = strengthThisWeek();
  $('#typeHint').textContent = 'منظمة الصحة العالمية توصي بيومين تقوية في الأسبوع على الأقل. الأسبوع هذا: ' + n + ' من 2.';
}
function syncSex(){
  const f = readPrefs().sex === 'f';
  $('#pregChip').hidden = !f;
  if (!f) form.querySelector('input[name="preg"]').checked = false;
  setLook({look: f ? 'long' : 'short'});
}
loadPrefs(); syncMusic(); syncSex();
form.addEventListener('change', e => {
  if (e.target.name === 'music' || e.target.name === 'type') syncMusic();
  if (e.target.name === 'sex') syncSex();
  savePrefs(); $('#formErr').hidden = true;
});
$('#file').addEventListener('change', e => {
  const f = e.target.files[0]; if (!f) return;
  S.file = f; $('#fileName').textContent = f.name; $('#fileLabel').classList.add('has'); $('#formErr').hidden = true;
});

/* ظبط التوقيت: سماعات البلوتوث تطلّع الصوت متأخر، فالشخصية تستناها */
let nudge = 0;
try { nudge = +(localStorage.getItem('daqqa-nudge') || 0) || 0; } catch (e) {}
const totalOffset = () => (S.prefs && S.prefs.out === 'bt' ? .2 : 0) + nudge;
function showNudge(){ $('#syncVal').textContent = (totalOffset() >= 0 ? '+' : '') + Math.round(totalOffset() * 1000) + ' ms'; }
function setNudge(d){ nudge = clamp(nudge + d, -.5, .5); try { localStorage.setItem('daqqa-nudge', String(nudge)); } catch (e) {} showNudge(); }
$('#syncEarlier').addEventListener('click', () => setNudge(-.03));
$('#syncLater').addEventListener('click', () => setNudge(.03));
$('#btnSync').addEventListener('click', () => {
  const p = $('#syncPanel'); p.hidden = !p.hidden; $('#btnSync').setAttribute('aria-expanded', String(!p.hidden)); showNudge();
});

const tick = () => new Promise(r => setTimeout(r, 30));
form.addEventListener('submit', async e => {
  e.preventDefault();
  const prefs = readPrefs(); S.prefs = prefs;
  const err = $('#formErr');
  if (prefs.music === 'song' && !S.file){ err.textContent = 'اختار أغنية أول، ولا بدّل لـ«إيقاع بس».'; err.hidden = false; return; }
  const ctx = audio();
  S.mode = prefs.type;
  if (prefs.music === 'beat'){
    const per = 60 / prefs.bpm, dur = (S.mode === 'strength' ? prefs.smins : prefs.mins) * 60, beats = [];
    for (let t = 0; t <= dur + per; t += per) beats.push(t);
    S.track = {kind:'beat', name:'إيقاع', period:per, beats, duration:dur};
  } else {
    const key = S.file.name + S.file.size + S.file.lastModified;
    if (S.fileKey !== key || !S.buffer){
      show('analyzing'); $('#anStep').textContent = 'نقروا الملف…'; await tick();
      try {
        const ab = await S.file.arrayBuffer();
        $('#anStep').textContent = 'نفكّوا الصوت…'; await tick();
        S.buffer = await new Promise((res, rej) => { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.catch) p.catch(rej); });
        $('#anStep').textContent = 'نتبعوا الإيقاع دقة دقة…'; await tick();
        S.song = {kind:'song', name:S.file.name, ...analyzeBuffer(S.buffer)};
        S.fileKey = key;
      } catch (x){
        show('setup'); err.textContent = 'ما قدرناش نقروا الملف هذا. جرّب ملف mp3 ولا m4a.'; err.hidden = false; return;
      }
    }
    S.track = S.mode === 'strength' ? loopTrack(S.song, prefs.smins * 60) : S.song;
  }
  makePlan();
});

function makePlan(){
  S.plan = S.mode === 'strength' ? buildStrength(S.track, S.prefs) : buildPlan(S.track, S.prefs);
  renderPlan(); show('plan');
  $('#stageNote').textContent = 'هذي أول حركة في تمرينك: «' + S.plan.segs[0].move.name + '».';
}
function renderPlan(){
  const {plan, track, prefs} = S;
  const bpm = Math.round(60 / track.period);
  $('#sBpm').textContent = bpm;
  $('#sDur').textContent = fmt(plan.endTime);
  $('#sMoves').textContent = plan.unique;
  $('#sKcal').textContent = Math.round(kcalUntil(plan.endTime));
  const who = prefs.sex === 'm' ? 'شاب' : 'بنت';
  $('#kcalNote').textContent = 'محسوبة لـ' + who + (prefs.kg ? ' على وزن ' + prefs.kg + ' كيلو. ' : ' على وزن ' + DEF_KG[prefs.sex] + ' كيلو، دخّل الوزن باش يطلع الرقم أقرب. ')
    + 'الرقم تقدير، والحقيقي يزيد وينقص حسب الجسم وقد شن تعطي في كل حركة.';
  const goal = dayGoal(prefs), have = dayMinutes();
  $('#planDaily').textContent = 'هذا التمرين يحسبلك حوالي ' + Math.round(creditUntil(plan.endTime)) + ' دقيقة من دورة اليوم ('
    + goal + ' دقيقة). ' + (have >= 1 ? 'عندك توا ' + Math.floor(have) + ' دقيقة.' : '');
  const songName = track.kind === 'song' ? '«' + track.name.replace(/\.[^.]+$/, '') + '»' : '';
  $('#planSub').textContent = plan.strength
    ? 'يوم تقوية: ' + plan.unique + ' حركات، كل وحدة ' + plan.reps + ' عدّة، والدورة تتعاود ' + plan.sets + (plan.sets > 1 ? ' مرات' : ' مرة') + '. راحة ' + plan.restS + ' ثانية بين الحركات' + (songName ? '، على ' + songName + '.' : '.')
    : track.kind === 'song'
      ? 'على ' + songName + '. الحركات القوية تجي في الأجزاء العالية من الأغنية.'
      : 'على إيقاع ' + bpm + ' دقة في الدقيقة، بلا موسيقى.';
  const pr = progress();
  $('#planProg').hidden = !(pr.step || pr.note);
  $('#planProg').textContent = 'مستواك: ' + (pr.step > 0 ? '+' : '') + pr.step + '. ' + (pr.note || '');
  $('#planSafety').hidden = !plan.medical;
  // أمان الأدوات اللي في التمرين هذا
  const used = [...new Set(plan.segs.flatMap(x => [x.move.eq, hasEq(x.move, prefs) && x.move.eqOpt].filter(Boolean)))];
  const box = $('#eqSafety'); box.hidden = !used.length;
  box.textContent = (used.length ? 'التمرين هذا يحتاج: ' + used.map(e => EQ[e]).join('، ') + '. خليهم قريب منك، وقبل كل أداة فيه 10 ثواني تجهيز. ' : '')
    + used.map(e => EQ_SAFE[e]).join(' ');
  // لما العدّات توصل الحد، نزيدوا الوزن مش العدّات
  if (plan.strength && prefs.eq.includes('weights') && plan.reps >= 14) box.textContent += ' العدّات وصلت ' + plan.reps + '، وقت تعبّي الشيشة أكثر ولا تاخذ وزن أثقل.';
  if (plan.strength && prefs.eq.includes('weights') && plan.reps >= 14) box.hidden = false;
  $('#bpmFix').hidden = track.kind !== 'song';
  const strip = $('#strip'); strip.innerHTML = '';
  const list = $('#moveList'); list.innerHTML = '';
  for (const s of plan.segs){
    const i = document.createElement('i'); i.className = 'l' + (s.str ? 2 : s.move.int); i.style.flexGrow = s.beats; strip.appendChild(i);
    if (s.phase === 'rest' || (s.str && s.setNo > 1)) continue;
    if (s.phase === 'prep'){
      const li = document.createElement('li');
      li.innerHTML = '<span class="t"></span><span class="nm"></span><span class="pill p1">تجهيز</span>';
      li.children[0].textContent = fmt(beatTime(track, s.start));
      li.children[1].textContent = s.move.name;
      list.appendChild(li); continue;
    }
    const li = document.createElement('li');
    if (s.str){
      li.innerHTML = '<span class="t"></span><span class="nm"></span><span class="pill p2">تقوية</span>';
      li.children[0].textContent = fmt(beatTime(track, s.start));
      li.children[1].textContent = s.move.name;
      const sm = document.createElement('small'); sm.textContent = s.sets + ' × ' + s.reps + ' عدّة · ' + s.move.mus.map(m => MUS[m]).join('، ') + eqTag(s.move);
      li.children[1].appendChild(sm); list.appendChild(li); continue;
    }
    const tag = s.phase === 'warm' ? 'تسخين · ' : s.phase === 'cool' ? 'تبريد · ' : '';
    li.innerHTML = '<span class="t"></span><span class="nm"></span><span class="pill p' + s.move.int + '"></span>';
    li.children[0].textContent = fmt(beatTime(track, s.start));
    li.children[1].textContent = s.move.name;
    const sm = document.createElement('small'); sm.textContent = tag + s.move.mus.map(m => MUS[m]).join('، ') + eqTag(s.move); li.children[1].appendChild(sm);
    li.children[2].textContent = LVL[s.move.int];
    list.appendChild(li);
  }
}
$('#btnShuffle').addEventListener('click', makePlan);
$('#btnBack').addEventListener('click', () => { show('setup'); $('#stageNote').textContent = 'مثال: «خطوة جنب ولمّة» على 110 دقة في الدقيقة.'; });
function retrack(f){
  S.song.retrack(f);
  S.track = S.mode === 'strength' ? loopTrack(S.song, S.prefs.smins * 60) : S.song;
  makePlan();
}
$('#bpmHalf').addEventListener('click', () => retrack(2));
$('#bpmDouble').addEventListener('click', () => retrack(.5));

/* ---------- التمرين ---------- */
function songTime(){
  const c = A.ctx; return c.currentTime - W.startAt - (c.outputLatency || c.baseLatency || 0) - totalOffset();
}
async function startWorkout(){
  const ctx = audio();
  try { await ctx.resume(); } catch (e) {}
  document.body.classList.add('workout');
  $('#hud').hidden = false; $('#paused').hidden = true; $('#syncPanel').hidden = true;
  $('#icPause').hidden = false; $('#icPlay').hidden = true;
  $('#tTotal').textContent = fmt(S.plan.endTime);
  W.segIdx = -1; W.beatIdx = null; W.nextSoon = null; W.kcalShown = -1; W.repTxt = ''; $('#reps').hidden = true;
  hudSeg(0);
  requestAnimationFrame(fitStageToHud);
  try { W.wake = await navigator.wakeLock?.request('screen'); } catch (e) { W.wake = null; }
  W.phase = 'count';
  const cd = $('#countdown'); cd.hidden = false;
  for (const n of ['3','2','1']){
    if (W.phase !== 'count') return;
    cd.textContent = n;
    await new Promise(r => setTimeout(r, 800));
  }
  cd.hidden = true;
  if (W.phase !== 'count') return;
  W.startAt = ctx.currentTime + .12;
  if (S.track.kind === 'song'){
    W.src = ctx.createBufferSource(); W.src.buffer = S.buffer; W.src.loop = !!S.track.loop; W.src.connect(A.master); W.src.start(W.startAt);
  } else {
    let k = 0; const B = S.track.beats, per = S.track.period, dur = S.plan.endTime;
    W.sched = setInterval(() => {
      const now = ctx.currentTime;
      while (k < B.length){
        const tk = W.startAt + B[k];
        if (tk > now + .15) break;
        if (B[k] >= dur){ clearInterval(W.sched); W.sched = null; break; }
        if (tk >= now - .05){
          kick(tk, k % 4 === 0 ? 1 : .8);
          hiss(tk + per / 2, .05, 'highpass', 7000, .25);
          if (k % 2 === 1) hiss(tk, .12, 'bandpass', 1600, .45);
          if (k % 32 === 0) hiss(tk, .9, 'highpass', 5000, .2);
        }
        k++;
      }
    }, 25);
  }
  W.phase = 'play';
}
function stopAudio(){
  if (W.src){ try { W.src.stop(); } catch (e) {} W.src.disconnect(); W.src = null; }
  if (W.sched){ clearInterval(W.sched); W.sched = null; }
  if (W.wake){ W.wake.release().catch(() => {}); W.wake = null; }
}
function leaveWorkout(){
  W.phase = 'off'; stopAudio();
  stageEl.style.top = stageEl.style.bottom = '';
  if (A.ctx && A.ctx.state === 'suspended') A.ctx.resume().catch(() => {});
  document.body.classList.remove('workout'); $('#hud').hidden = true; $('#countdown').hidden = true;
}
function togglePause(){
  if (W.phase === 'play'){ A.ctx.suspend(); W.phase = 'paused'; $('#paused').hidden = false; $('#icPause').hidden = true; $('#icPlay').hidden = false; $('#btnPause').setAttribute('aria-label','كمّل'); }
  else if (W.phase === 'paused'){ A.ctx.resume(); W.phase = 'play'; $('#paused').hidden = true; $('#icPause').hidden = false; $('#icPlay').hidden = true; $('#btnPause').setAttribute('aria-label','وقّف'); }
}
function finish(){
  leaveWorkout();
  let n = 1;
  try {
    const today = new Date().toLocaleDateString('en-CA');
    const d = JSON.parse(localStorage.getItem('daqqa-days') || '[]');
    if (!d.includes(today)) d.push(today);
    localStorage.setItem('daqqa-days', JSON.stringify(d.slice(-90)));
    const set = new Set(d), dt = new Date(); n = 0;
    while (set.has(dt.toLocaleDateString('en-CA'))){ n++; dt.setDate(dt.getDate() - 1); }
  } catch (e) { n = 1; }
  $('#dDur').textContent = fmt(S.plan.endTime);
  $('#dMoves').textContent = S.plan.unique;
  $('#dKcal').textContent = Math.round(kcalUntil(S.plan.endTime));
  $('#dStreak').textContent = n;
  const hist = load('daqqa-hist', []);
  hist.push({date:todayKey(), type:S.mode, min:Math.round(creditUntil(S.plan.endTime)), rpe:null});
  save('daqqa-hist', hist.slice(-120));
  for (const bt of document.querySelectorAll('#rpeOpts button')){ bt.disabled = false; bt.setAttribute('aria-pressed', 'false'); }
  $('#rpeMsg').hidden = true;
  const f = S.prefs.sex === 'f', goal = dayGoal(S.prefs);
  const have = addDay(creditUntil(S.plan.endTime)), left = Math.ceil(goal - have);
  $('#dayMin').textContent = Math.floor(have); $('#dayGoal').textContent = goal;
  $('#ringFg').style.strokeDashoffset = String(314.16 * (1 - clamp(have / goal, 0, 1)));
  const rule = S.prefs.age === 'u18' ? 'تحت 18: 60 دقيقة كل يوم.' : 'الهدف 30 دقيقة في اليوم، 5 أيام في الأسبوع.';
  $('#dayMsg').textContent = left > 0
    ? 'باقيلك ' + left + ' دقيقة حركة متوسطة باش ' + (f ? 'تسكّري' : 'تسكّر') + ' دورة اليوم. ' + rule
    : (f ? 'سكّرتي' : 'سكّرت') + ' دورة اليوم. ' + rule + ' دقيقة الحركة القوية تتحسب بدقيقتين.';
  const rb = $('#btnRest'); rb.hidden = left <= 0;
  rb.textContent = (f ? 'كمّلي ' : 'كمّل ') + Math.max(5, left) + ' دقيقة على الإيقاع';
  W.restMin = Math.max(5, left);
  const sw = strengthThisWeek();
  const strTxt = S.mode === 'strength' ? ' أيام التقوية الأسبوع هذا: ' + sw + ' من 2.' : '';
  $('#doneMsg').textContent = (n > 1 ? 'هذا يومك رقم ' + n + ' ورا بعض. ' + (S.prefs.sex === 'f' ? 'كمّلي هكي.' : 'كمّل هكي.') : 'أول يوم. نستنوك غدوة على نفس الدقة.') + strTxt;
  $('#stageNote').textContent = '';
  show('done');
}
$('#btnStart').addEventListener('click', startWorkout);
$('#btnAgain').addEventListener('click', startWorkout);
$('#rpeOpts').addEventListener('click', e => {
  const bt = e.target.closest('button[data-rpe]'); if (!bt || bt.disabled) return;
  const rpe = bt.dataset.rpe, p = progress();
  if (rpe === 'easy'){ p.step = Math.min(4, p.step + 1); p.note = 'قلت التمرين اللي فات سهل، فزدنا شوية.'; }
  if (rpe === 'hard'){ p.step = Math.max(-2, p.step - 1); p.note = 'قلت التمرين اللي فات صعب، فخففنا شوية.'; }
  save('daqqa-prog', p);
  const hist = load('daqqa-hist', []); if (hist.length) { hist[hist.length - 1].rpe = rpe; save('daqqa-hist', hist); }
  for (const x of document.querySelectorAll('#rpeOpts button')){ x.disabled = true; x.setAttribute('aria-pressed', String(x === bt)); }
  const m = $('#rpeMsg'); m.hidden = false;
  m.textContent = rpe === 'easy' ? 'التمرين الجاي بيكون أصعب شوية.'
    : rpe === 'hard' ? 'التمرين الجاي بيكون أخف شوية. لو حسيت بدوخة ولا وجع، ارتاح.'
    : 'هذا المطلوب. ومع كل أسبوع فيه تمرينين ولا أكثر، نزيدوا شوية لحالنا.';
});
$('#btnRest').addEventListener('click', () => {
  S.mode = 'cardio';
  const per = 60 / (S.prefs.bpm || 120), dur = W.restMin * 60, beats = [];
  for (let t = 0; t <= dur + per; t += per) beats.push(t);
  S.track = {kind:'beat', name:'إيقاع', period:per, beats, duration:dur};
  makePlan();
});
$('#btnNew').addEventListener('click', () => { show('setup'); $('#stageNote').textContent = 'مثال: «خطوة جنب ولمّة» على 110 دقة في الدقيقة.'; });
$('#btnExit').addEventListener('click', () => {
  // الدقايق اللي تدارت تتحسب لليوم حتى لو طلع قبل ما يكمل
  if (W.phase === 'play' || W.phase === 'paused') addDay(creditUntil(Math.max(0, songTime())));
  leaveWorkout(); renderPlan(); show('plan');
});
$('#btnPause').addEventListener('click', togglePause);
document.addEventListener('keydown', e => {
  if (W.phase === 'off') return;
  if (e.key === ' ' && e.target === document.body){ e.preventDefault(); togglePause(); }
  if (e.key === 'Escape') $('#btnExit').click();
});

function eqTag(m){
  const e = m.eq || (S.prefs && m.eqOpt && S.prefs.eq.includes(m.eqOpt) ? m.eqOpt : null);
  return e ? ' · ' + EQ[e] : '';
}
function hudSeg(i){
  const s = S.plan.segs[i], n = S.plan.segs[i + 1];
  $('#hudName').textContent = s.move.name;
  $('#hudCue').textContent = cueFor(s.move);
  const l = $('#hudLvl'); l.className = 'pill p' + (s.str ? 2 : s.phase === 'rest' || s.phase === 'prep' ? 1 : s.move.int);
  l.textContent = s.phase === 'warm' ? 'تسخين' : s.phase === 'cool' ? 'تبريد' : s.phase === 'rest' ? 'راحة' : s.phase === 'prep' ? 'تجهيز'
    : s.str ? 'مجموعة ' + s.setNo + ' من ' + s.sets : LVL[s.move.int];
  $('#nextName').textContent = n ? n.move.name + (n.str && n.sets > 1 ? ' · مجموعة ' + n.setNo : '') : 'آخر حركة، كمّل للآخر';
  $('#reps').hidden = !(s.str || s.phase === 'rest' || s.phase === 'prep'); W.repTxt = '';
}
const eightEls = [...document.querySelectorAll('#eight span')];
// وقت التمرين: المسرح ياخذ المساحة بين الكلام فوق والعدّاد تحت بس، باش الكلام ما يغطيش الوجه
function fitStageToHud(){
  if (!document.body.classList.contains('workout')) return;
  const head = $('.hud-head').getBoundingClientRect(), foot = $('.hud-bottom').getBoundingClientRect(), wrap = $('#stageWrap').getBoundingClientRect();
  stageEl.style.top = Math.max(0, head.bottom - wrap.top + 4) + 'px';
  stageEl.style.bottom = Math.max(0, wrap.bottom - foot.top + 4) + 'px';
}
new ResizeObserver(fitStageToHud).observe($('.hud-head'));
new ResizeObserver(fitStageToHud).observe($('.hud-bottom'));
addEventListener('resize', fitStageToHud);

/* ---------- الرسم كل فريم ---------- */
const previewSeg = {start:0, cycle:4, move:MOVES.find(m => m.id === 'steptouch')};
function segAt(b){
  const segs = S.plan.segs; let i = clamp(W.segIdx, 0, segs.length - 1);
  while (i < segs.length - 1 && b >= segs[i].start + segs[i].beats) i++;
  while (i > 0 && b < segs[i].start) i--;
  return i;
}
function frame(){
  requestAnimationFrame(frame);
  let pose, beatPos = null;
  if (W.phase === 'play' || W.phase === 'paused'){
    const t = songTime(), segs = S.plan.segs;
    if (t >= S.plan.endTime){ finish(); return; }
    const b = timeBeat(S.track, t), bc = Math.max(0, b);
    const i = segAt(bc), s = segs[i];
    if (i !== W.segIdx){ W.segIdx = i; hudSeg(i); }
    if (s.str || s.phase === 'rest' || s.phase === 'prep'){
      // في المجموعة نعدّوا العدّات، وفي الراحة الثواني الباقية
      const txt = s.str
        ? Math.min(s.reps, Math.floor((bc - s.start) / (s.cycle / s.rpc)) + 1) + '<small>من ' + s.reps + ' عدّة</small>'
        : Math.max(0, Math.ceil(beatTime(S.track, s.start + s.beats) - t)) + '<small>' + (s.phase === 'prep' ? 'ثانية تجهيز' : 'ثانية راحة') + '</small>';
      if (txt !== W.repTxt){ $('#reps').innerHTML = txt; W.repTxt = txt; }
    }
    W.eqMove = s.move; W.eqPhase = s.move.eq === 'rope' ? (s.phase === 'prep' ? .5 : (bc - s.start) / (s.cycle / s.move.cycle) + s.move.ropeOff) : 0;
    pose = poseAt(s, bc);
    const into = bc - s.start;
    if (i > 0 && into < 1) pose = lerpPose(poseAt(segs[i - 1], bc), pose, ease(into));
    beatPos = b;
    const bi = Math.floor(bc) % 8;
    if (bi !== W.beatIdx){ eightEls.forEach((el, k) => el.classList.toggle('on', k === bi)); W.beatIdx = bi; }
    const left = s.start + s.beats - bc, soon = !!segs[i + 1] && left <= 8;
    if (soon !== W.nextSoon){ $('#next').classList.toggle('soon', soon); W.nextSoon = soon; }
    $('#next').firstChild.textContent = soon ? 'الجاية بعد ' + Math.ceil(left) + ': ' : 'الجاية: ';
    $('#tElapsed').textContent = fmt(Math.max(0, t));
    $('#progBar').style.width = (clamp(t / S.plan.endTime, 0, 1) * 100) + '%';
    const kc = Math.floor(kcalUntil(t));
    if (kc !== W.kcalShown){ $('#hudKcal').textContent = kc + ' سعرة تقريباً'; W.kcalShown = kc; }
  } else if (W.phase === 'count'){
    pose = poseAt(S.plan.segs[0], 0); W.eqMove = S.plan.segs[0].move; W.eqPhase = 0;
  } else {
    const onPlan = S.plan && !$('#plan').hidden;
    const seg = onPlan ? {...S.plan.segs[0], start:0} : previewSeg;
    const bpm = onPlan ? 60 / S.track.period / (S.plan.half ? 2 : 1) : 110;
    const b = reduceMotion ? .5 : performance.now() / 1000 * bpm / 60;
    pose = poseAt(seg, b);
    beatPos = reduceMotion ? null : b;
    W.eqMove = seg.move; W.eqPhase = seg.move.eq === 'rope' ? b / (seg.cycle / seg.move.cycle) + seg.move.ropeOff : 0;
  }
  if (!rig) return;
  if (beatPos !== null){
    const fr = ((beatPos % 1) + 1) % 1;
    // نطة صغيرة مع كل دقة، إلا وهو قاعد ولا على الكرسي
    if (!(W.eqMove && W.eqMove.eq === 'chair')) pose.dy -= .016 * (1 + Math.cos(2 * Math.PI * fr)) / 2;
    const strong = Math.floor(beatPos) % 8 === 0 ? 1 : .55;
    ring.scale.setScalar(1 + .12 * fr);
    ring.material.opacity = (1 - fr) * .8 * strong;
  } else ring.material.opacity = 0;
  applyPose(pose, beatPos);
  showEquipment(W.eqMove, W.eqPhase);
  const lift = clamp(pose.dy, 0, .5) * (W.eqMove && W.eqMove.eq === 'chair' ? 1 : 0);
  if (Math.abs(lift - camLift) > .001){ camLift += (lift - camLift) * (reduceMotion ? 1 : .06); aimCamera(); }
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);

/* ---------- النسخة: التقدم محفوظ في الموبايل بس، فنحفظوه في ملف ونرجعوه في موبايل جديد ---------- */
const SAVED = ['daqqa-prog','daqqa-hist','daqqa-today','daqqa-days','daqqa-prefs','daqqa-nudge'];
function backupMsg(t){ const m = $('#backupMsg'); m.textContent = t; m.hidden = false; }
$('#btnExport').addEventListener('click', async () => {
  const data = {app:'daqqa', v:1, saved:new Date().toISOString()};
  for (const k of SAVED){ try { data[k] = localStorage.getItem(k); } catch (e) {} }
  const name = 'daqqa-backup-' + todayKey() + '.json';
  const file = new File([JSON.stringify(data)], name, {type:'application/json'});
  try {
    if (navigator.canShare && navigator.canShare({files:[file]})) await navigator.share({files:[file], title:'نسخة دقّة'});
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }
    backupMsg('تحفظت النسخة. حطها في الدرايف ولا ابعتها لروحك، وفي الموبايل الجديد اضغط «رجّع نسخة».');
  } catch (e) { if (e && e.name !== 'AbortError') backupMsg('ما قدرناش نحفظوا النسخة. جرّب مرة تانية.'); }
});
$('#importFile').addEventListener('change', async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (d.app !== 'daqqa') throw new Error('not ours');
    for (const k of SAVED) if (d[k] != null) localStorage.setItem(k, d[k]);
    backupMsg('رجعت النسخة. نعاودوا نحمّلوا الصفحة…');
    setTimeout(() => location.reload(), 900);
  } catch (x) { backupMsg('الملف هذا مش نسخة متاع دقّة.'); }
  e.target.value = '';
});

// مدخل صغير للاختبارات اللي نديروها بالمتصفح
window.__daqqa = {MOVES, track:() => S.track, plan:() => S.plan, look:setLook,
  snapEq(m, k, phase = 0){ if (!rig) return null; const pz = m.keys[k]; applyPose(pz, 0); for (let i = 0; i < 40; i++) showEquipment(m, phase); applyPose(pz, 0); showEquipment(m, phase);
    camLift = m.eq === 'chair' ? clamp(pz.dy, 0, .5) : 0; aimCamera(); renderer.render(scene, camera); return renderer.domElement.toDataURL(); },
  snap(p){ if (!rig) return null; applyPose(p, 0); renderer.render(scene, camera); return renderer.domElement.toDataURL(); }};
