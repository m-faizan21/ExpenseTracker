/**
 * Date Range Helper
 * Iska kaam dashboard filters ke liye start aur end date dena hai.
 */
const getDateRange = (range) => {
  const now = new Date();
  let start;

  switch (range) {
    case "daily":
      // Aaj ki midnight (00:00:00) se start karne ke liye
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;

    case "weekly":
      // Mutation Fix: 'now' ko badalne ki jagah humne calculation ke liye 
      // ek naya date object use kiya hai taaki logic na fate.
      const tempDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const firstDayOfWeek = tempDate.getDate() - tempDate.getDay();
      start = new Date(tempDate.setDate(firstDayOfWeek));
      break;

    case "monthly":
      // Is mahine ki 1st date se start
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      break;

    case "yearly":
      // Is saal ki 1st January se start
      start = new Date(now.getFullYear(), 0, 1);
      break;

    default:
      // Agar kuch match na kare toh default Monthly filter chalega
      start = new Date(now.getFullYear(), now.getMonth(), 1);
  }

  // End hamesha current exact time (now) rahega
  return { start, end: new Date() };
};

export default getDateRange;






















// {const getDateRange = (range) => {
//   const now = new Date();
//   let start;

//   switch (range) {
//     case "daily":
//       start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
//       break;
//     case "weekly":
//       const firstDayOfWeek = now.getDate() - now.getDay();
//       start = new Date(now.setDate(firstDayOfWeek));
//       break;
//     case "monthly":
//       start = new Date(now.getFullYear(), now.getMonth(), 1);
//       break;
//     case "yearly":
//       start = new Date(now.getFullYear(), 0, 1);
//       break;
//     default:
//       start = new Date(now.getFullYear(), now.getMonth(), 1); // default monthly
//   }

//   return { start, end: new Date() };
// };
// export default getDateRange}