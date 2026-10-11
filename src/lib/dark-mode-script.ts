// سكربت صغير يشتغل قبل ما الصفحة تترسم، باش الوضع الداكن المحفوظ ما يرمشش.

/**
 * يشتغل قبل الرسم باش ما يصيرش وميض: لو المستخدم اختار وضع يدوياً نطبقه،
 * وإلا نخلي CSS يتبع إعداد الجهاز.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`;
