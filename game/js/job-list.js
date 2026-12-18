// Job list: the houses in playing order, and all their jobs in one numbered list.
globalThis.NM = globalThis.NM || {};

(function (NM) {
  NM.houses = [NM.housePlum];

  // Each job gets its house's colours and floor, and knows its number and its place on the job board.
  NM.houses.forEach((house, index) => {
    house.jobs.forEach((job, place) => Object.assign(job, { colours: house.colours, floor: house.floor, house: index, place }));
  });
  NM.jobList = NM.houses.flatMap((house) => house.jobs);
  NM.jobList.forEach((job, i) => { job.number = i + 1; });
})(globalThis.NM);
