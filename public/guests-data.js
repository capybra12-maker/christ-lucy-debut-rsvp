(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.DEBUT_DATA = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const EVENT_INFO = {
    celebrant: 'Christ Lucy Madayag De Guzman',
    title: "Christ Lucy's Eighteenth Debut",
    dateDisplay: 'January 8, 2027',
    dateShort: '8-Jan-27',
    dayOfWeek: 'Friday',
    timeDisplay: '4:30 PM',
    isoDateTime: '2027-01-08T16:30:00+08:00',
    venue: 'The Bella Plaza',
    totalGuestCapacity: 160,
    totalFamilyCapacity: 10,
    totalCapacity: 170
  };

  function entry(id, rowNo, guest, reservedSeats, group) {
    return {
      id,
      rowNo,
      guest,
      reservedSeats,
      group,
      invitationSent: false,
      rsvpStatus: 'Pending', // 'Pending' | 'Confirmed' | 'Declined'
      companions: [],
      attendingSeats: 0,
      tableNo: '',
      remarks: '',
      updatedAt: null
    };
  }

  const INITIAL_GUESTS = [
    // Immediate Family (10 seats)
    entry('fam-1', 1, 'Christ Lucy De Guzman', 1, 'FAMILY'),
    entry('fam-2', 2, 'Arden De Guzman', 1, 'FAMILY'),
    entry('fam-3', 3, 'Marlen De Guzman', 1, 'FAMILY'),
    entry('fam-4', 4, 'Christ Lenard De Guzman', 1, 'FAMILY'),
    entry('fam-5', 5, 'Christian Lumio', 1, 'FAMILY'),
    entry('fam-6', 6, 'Arden Christ De Guzman', 1, 'FAMILY'),
    entry('fam-7', 7, 'Jaco Balverde', 1, 'FAMILY'),
    entry('fam-8', 8, 'Joan Syfu', 1, 'FAMILY'),
    entry('fam-9', 9, 'Sevastiana Balverde', 1, 'FAMILY'),
    entry('fam-10', 10, 'Jennifer Agligar', 1, 'FAMILY'),

    // Invited Guests (160 seats total, rows 1..160)
    entry('guest-1', 1, 'Arnel De Guzman and Family', 3, 'GUEST'),
    entry('guest-4', 4, 'Masao De Guzman', 2, 'GUEST'),
    entry('guest-6', 6, 'Arlene Cunanan and Family', 4, 'GUEST'),
    entry('guest-10', 10, 'Jeddu Celedio and Family', 4, 'GUEST'),
    entry('guest-14', 14, 'Arnold De Guzman and Family', 4, 'GUEST'),
    entry('guest-18', 18, 'Arnold De Guzman Jr.', 1, 'GUEST'),
    entry('guest-19', 19, 'Jose Madayag Jr. and Family', 3, 'GUEST'),
    entry('guest-22', 22, 'Raul Cortez and Family', 8, 'GUEST'),
    entry('guest-30', 30, 'Ramir Madayag and Family', 5, 'GUEST'),
    entry('guest-35', 35, 'Edwin Madayag and Family', 10, 'GUEST'),
    entry('guest-45', 45, 'Ricky Madayag and Family', 5, 'GUEST'),
    entry('guest-50', 50, 'Lou Laquian and Family', 11, 'GUEST'),
    entry('guest-61', 61, 'Chin De Guzman', 2, 'GUEST'),
    entry('guest-63', 63, 'Merly Mayuyu', 1, 'GUEST'),
    entry('guest-64', 64, 'Sean Gabriel Saenz and Family', 4, 'GUEST'),
    entry('guest-68', 68, 'Cooney Talavera', 1, 'GUEST'),
    entry('guest-69', 69, 'Emar Mejia', 1, 'GUEST'),
    entry('guest-70', 70, 'Jun Paragas', 1, 'GUEST'),
    entry('guest-71', 71, 'Ricky Barayoga', 1, 'GUEST'),
    entry('guest-72', 72, 'Romel Vergara', 1, 'GUEST'),
    entry('guest-73', 73, 'Jay Nidea', 1, 'GUEST'),
    entry('guest-74', 74, 'Charles Corpuz', 1, 'GUEST'),
    entry('guest-75', 75, 'Roseller Justo Romero', 1, 'GUEST'),
    entry('guest-76', 76, 'Jose Sanggalang', 2, 'GUEST'),
    entry('guest-78', 78, 'Mr. And Mrs. Ton Dungca', 2, 'GUEST'),
    entry('guest-80', 80, 'Tope Galang', 2, 'GUEST'),
    entry('guest-82', 82, 'Irene Lingat', 2, 'GUEST'),
    entry('guest-84', 84, 'Joan Atienza', 2, 'GUEST'),
    entry('guest-86', 86, 'Robina Atienza', 2, 'GUEST'),
    entry('guest-88', 88, 'Mr. and Mrs. David Poklay', 2, 'GUEST'),
    entry('guest-90', 90, 'Girlie Talavera', 2, 'GUEST'),
    entry('guest-92', 92, 'Roverlyn Lumio', 3, 'GUEST'),
    entry('guest-95', 95, 'Myk Tayag', 2, 'GUEST'),
    entry('guest-97', 97, 'Albert Tranquilino', 2, 'GUEST'),
    entry('guest-99', 99, 'Joel Aberas', 2, 'GUEST'),
    entry('guest-101', 101, 'Mylyn Medina', 2, 'GUEST'),
    entry('guest-103', 103, 'Dheyen Rendora', 1, 'GUEST'),
    entry('guest-104', 104, 'Dolly Hurgo', 2, 'GUEST'),
    entry('guest-106', 106, 'Cora Beltran', 2, 'GUEST'),
    entry('guest-108', 108, 'Andrea Velasco', 2, 'GUEST'),
    entry('guest-110', 110, 'Alvin Mallari', 2, 'GUEST'),
    entry('guest-112', 112, 'Rommel Reamico', 2, 'GUEST'),
    entry('guest-114', 114, 'Nicanor Bartolome', 2, 'GUEST'),
    entry('guest-116', 116, 'Ronald Umipig', 2, 'GUEST'),
    entry('guest-118', 118, 'Jhoan Altre', 2, 'GUEST'),
    entry('guest-120', 120, 'Marckly Dare', 1, 'GUEST'),
    entry('guest-121', 121, 'Alvin Sy', 2, 'GUEST'),
    entry('guest-123', 123, 'Harvy King', 2, 'GUEST'),
    entry('guest-125', 125, 'Reynaldo Terrado', 2, 'GUEST'),
    entry('guest-127', 127, 'Soc Alingcumot', 1, 'GUEST'),
    entry('guest-128', 128, 'Miriam Magno', 2, 'GUEST'),
    entry('guest-130', 130, 'Flor Galang', 1, 'GUEST'),
    entry('guest-131', 131, 'Maricel Macasiub', 1, 'GUEST'),
    entry('guest-132', 132, 'Violeta Javier', 1, 'GUEST'),
    entry('guest-133', 133, 'Anatalia Sy', 1, 'GUEST'),
    entry('guest-134', 134, 'Teresita Dumlao', 1, 'GUEST'),
    entry('guest-135', 135, 'Ana Cacal', 1, 'GUEST'),
    entry('guest-136', 136, 'Narcisa Figuerres', 1, 'GUEST'),
    entry('guest-137', 137, 'Amelia Cecilia Reyes', 1, 'GUEST'),
    entry('guest-138', 138, 'Carlota Aquino', 1, 'GUEST'),
    entry('guest-139', 139, 'Imelda Soriano', 1, 'GUEST'),
    entry('guest-140', 140, 'Rayne Zoie Alzadon', 1, 'GUEST'),
    entry('guest-141', 141, 'Karl Mathew Galang', 1, 'GUEST'),
    entry('guest-142', 142, 'Mark Joseph Laxa', 1, 'GUEST'),
    entry('guest-143', 143, 'Ben Benedict Buendia', 1, 'GUEST'),
    entry('guest-144', 144, 'Joshua Datu', 1, 'GUEST'),
    entry('guest-145', 145, 'Alex Carilyle Zamuco', 1, 'GUEST'),
    entry('guest-146', 146, 'Kristine Iya Arcena', 3, 'GUEST'),
    entry('guest-149', 149, 'Frenchess Jollah Aborde', 1, 'GUEST'),
    entry('guest-150', 150, 'Antonia Valen Fulla', 1, 'GUEST'),
    entry('guest-151', 151, 'Sofia Jane Torreja', 2, 'GUEST'),
    entry('guest-153', 153, 'Jerus Ordiz', 1, 'GUEST'),
    entry('guest-154', 154, 'Khrystan Miranda', 1, 'GUEST'),
    entry('guest-155', 155, 'Karl Louis Dantes', 1, 'GUEST'),
    entry('guest-156', 156, 'Rain Justine Estrella', 1, 'GUEST'),
    entry('guest-157', 157, 'Michael Cedrick Valencia', 1, 'GUEST'),
    entry('guest-158', 158, 'Christian Jayhe Angeles', 1, 'GUEST'),
    entry('guest-159', 159, 'Elizabeth Joven', 2, 'GUEST')
  ];

  return { EVENT_INFO, INITIAL_GUESTS };
});
