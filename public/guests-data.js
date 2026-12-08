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
    totalGuestCapacity: 156,
    totalCapacity: 156
  };

  function entry(id, rowNo, guest, reservedSeats, group, hideCompanions) {
    return {
      id,
      rowNo,
      guest,
      reservedSeats,
      group,
      hideCompanions: Boolean(hideCompanions),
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
    // Invited Guests (156 seats total, rows 1..156)
    entry('guest-1', 1, 'Arnel De Guzman and Family', 3, 'GUEST'),
    entry('guest-4', 4, 'Masao De Guzman', 2, 'GUEST'),
    entry('guest-6', 6, 'Arlene Cunanan and Family', 4, 'GUEST'),
    entry('guest-10', 10, 'Arcelyn Balverde and Family', 4, 'GUEST'),
    entry('guest-14', 14, 'Arnold De Guzman and Family', 4, 'GUEST'),
    entry('guest-18', 18, 'Arnold De Guzman Jr.', 1, 'GUEST'),
    entry('guest-19', 19, 'Jose Madayag Jr. and Family', 3, 'GUEST'),
    entry('guest-22', 22, 'Raul Cortez and Family', 8, 'GUEST'),
    entry('guest-30', 30, 'Ramir Madayag and Family', 5, 'GUEST'),
    entry('guest-35', 35, 'Edwin Madayag and Family', 9, 'GUEST'),
    entry('guest-45', 44, 'Ricky Madayag and Family', 4, 'GUEST'),
    entry('guest-50', 48, 'Lou Laquian and Family', 11, 'GUEST'),
    entry('guest-61', 59, 'Chin De Guzman', 2, 'GUEST'),
    entry('guest-63', 61, 'Merly Mayuyu', 1, 'GUEST'),
    entry('guest-64', 62, 'Sean Gabriel Saenz and Family', 3, 'GUEST'),
    entry('guest-68', 65, 'Cooney Talavera', 1, 'GUEST'),
    entry('guest-69', 66, 'Emar Mejia', 1, 'GUEST'),
    entry('guest-70', 67, 'Jun Paragas', 1, 'GUEST'),
    entry('guest-71', 68, 'Ricky Barayoga', 1, 'GUEST'),
    entry('guest-72', 69, 'Romel Vergara', 1, 'GUEST'),
    entry('guest-73', 70, 'Jay Nidea', 1, 'GUEST'),
    entry('guest-74', 71, 'Charles Corpuz', 1, 'GUEST'),
    entry('guest-75', 72, 'Roseller Justo Romero', 1, 'GUEST'),
    entry('guest-76', 73, 'Jose Sanggalang', 2, 'GUEST'),
    entry('guest-78', 75, 'Mr. And Mrs. Ton Dungca', 2, 'GUEST', true),
    entry('guest-80', 77, 'Tope Galang', 2, 'GUEST'),
    entry('guest-82', 79, 'Irene Lingat', 2, 'GUEST'),
    entry('guest-84', 81, 'Joan Atienza', 2, 'GUEST'),
    entry('guest-86', 83, 'Robina Atienza', 2, 'GUEST'),
    entry('guest-88', 85, 'Mr. and Mrs. David Poklay', 2, 'GUEST', true),
    entry('guest-90', 87, 'Girlie Talavera', 2, 'GUEST'),
    entry('guest-92', 89, 'Roverlyn Lumio', 3, 'GUEST'),
    entry('guest-95', 92, 'Myk Tayag', 2, 'GUEST'),
    entry('guest-97', 94, 'Albert Tranquilino', 2, 'GUEST'),
    entry('guest-99', 96, 'Joel Aberas', 2, 'GUEST'),
    entry('guest-101', 98, 'Mylyn Medina', 2, 'GUEST'),
    entry('guest-103', 100, 'Dheyen Rendora', 1, 'GUEST'),
    entry('guest-104', 101, 'Dolly Hurgo', 2, 'GUEST'),
    entry('guest-106', 103, 'Cora Beltran', 2, 'GUEST'),
    entry('guest-108', 105, 'Andrea Velasco', 2, 'GUEST'),
    entry('guest-110', 107, 'Alvin Mallari', 2, 'GUEST'),
    entry('guest-112', 109, 'Rommel Reamico', 2, 'GUEST'),
    entry('guest-114', 111, 'Mr. And Mrs. Nicanor Bartolome', 2, 'GUEST', true),
    entry('guest-116', 113, 'Ronald Umipig', 2, 'GUEST'),
    entry('guest-118', 115, 'Marckly Dare and Jhoan Altre', 2, 'GUEST', true),
    entry('guest-121', 117, 'Alvin Sy', 2, 'GUEST'),
    entry('guest-123', 119, 'Harvy King', 2, 'GUEST'),
    entry('guest-125', 121, 'Reynaldo Terrado', 2, 'GUEST'),
    entry('guest-127', 123, 'Soc Alingcumot', 1, 'GUEST'),
    entry('guest-128', 124, 'Miriam Magno', 2, 'GUEST'),
    entry('guest-130', 126, 'Flor Galang', 1, 'GUEST'),
    entry('guest-131', 127, 'Maricel Macasiub', 1, 'GUEST'),
    entry('guest-132', 128, 'Violeta Javier', 1, 'GUEST'),
    entry('guest-133', 129, 'Anatalia Sy', 1, 'GUEST'),
    entry('guest-134', 130, 'Teresita Dumlao', 1, 'GUEST'),
    entry('guest-135', 131, 'Ana Cacal', 1, 'GUEST'),
    entry('guest-136', 132, 'Narcisa Figuerres', 1, 'GUEST'),
    entry('guest-137', 133, 'Amelia Cecilia Reyes', 1, 'GUEST'),
    entry('guest-138', 134, 'Carlota Aquino', 1, 'GUEST'),
    entry('guest-139', 135, 'Imelda Soriano', 1, 'GUEST'),
    entry('guest-140', 136, 'Rayne Zoie Alzadon', 1, 'GUEST'),
    entry('guest-141', 137, 'Karl Mathew Galang', 1, 'GUEST'),
    entry('guest-142', 138, 'Mark Joseph Laxa', 1, 'GUEST'),
    entry('guest-143', 139, 'Ben Benedict Buendia', 1, 'GUEST'),
    entry('guest-144', 140, 'Joshua Datu', 1, 'GUEST'),
    entry('guest-145', 141, 'Alex Carilyle Zamuco', 1, 'GUEST'),
    entry('guest-146', 142, 'Kristine Iya Arcena', 3, 'GUEST'),
    entry('guest-149', 145, 'Frenchess Jollah Aborde', 1, 'GUEST'),
    entry('guest-150', 146, 'Antonia Valen Fulla', 1, 'GUEST'),
    entry('guest-151', 147, 'Sofia Jane Torreja', 2, 'GUEST'),
    entry('guest-153', 149, 'Jerus Ordiz', 1, 'GUEST'),
    entry('guest-154', 150, 'Khrystan Miranda', 1, 'GUEST'),
    entry('guest-155', 151, 'Karl Louis Dantes', 1, 'GUEST'),
    entry('guest-156', 152, 'Rain Justine Estrella', 1, 'GUEST'),
    entry('guest-157', 153, 'Michael Cedrick Valencia', 1, 'GUEST'),
    entry('guest-158', 154, 'Christian Jayhe Angeles', 1, 'GUEST'),
    entry('guest-159', 155, 'Elizabeth Joven', 2, 'GUEST')
  ];

  return { EVENT_INFO, INITIAL_GUESTS };
});
