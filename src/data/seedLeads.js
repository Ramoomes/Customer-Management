function localDate(baseDate, offset = 0) {
  const date = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + offset,
    12,
  )

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function localTimestamp(baseDate, offset, hour = 10) {
  return new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + offset,
    hour,
  ).toISOString()
}

const leadTemplates = [
  ['emma-wilson', 'Emma Wilson', 'emma.wilson@example.com', '(512) 555-0142', 'Deep Cleaning', 220, 260, 'New', 0, 8, 'Morning', 2, 2, 1450, '78701'],
  ['daniel-carter', 'Daniel Carter', 'daniel.carter@example.com', '(512) 555-0178', 'Move-Out Cleaning', 280, 340, 'Contacted', -1, 6, 'Afternoon', 3, 2, 1850, '78704'],
  ['sophia-martinez', 'Sophia Martinez', 'sophia.martinez@example.com', '(512) 555-0126', 'Recurring Cleaning', 180, 220, 'Quote Sent', 0, 5, 'Morning', 2, 2, 1320, '78703'],
  ['olivia-brown', 'Olivia Brown', 'olivia.brown@example.com', '(512) 555-0194', 'Standard Cleaning', 120, 150, 'Booked', null, 3, 'Afternoon', 1, 1, 820, '78702'],
  ['michael-davis', 'Michael Davis', 'michael.davis@example.com', '(512) 555-0161', 'Post-Construction Cleaning', 380, 460, 'New', 1, 12, 'Morning', 4, 3, 2750, '78746'],
  ['ava-thompson', 'Ava Thompson', 'ava.thompson@example.com', '(512) 555-0119', 'Deep Cleaning', 150, 190, 'Lost', null, 9, 'Afternoon', 2, 1, 1050, '78705'],
  ['noah-anderson', 'Noah Anderson', 'noah.anderson@example.com', '(512) 555-0183', 'Standard Cleaning', 180, 220, 'Contacted', 2, 10, 'Morning', 3, 2, 1680, '78731'],
  ['mia-robinson', 'Mia Robinson', 'mia.robinson@example.com', '(512) 555-0137', 'Move-Out Cleaning', 250, 310, 'Booked', null, 4, 'Afternoon', 3, 2, 1720, '78745'],
  ['ethan-clark', 'Ethan Clark', 'ethan.clark@example.com', '(512) 555-0155', 'Deep Cleaning', 280, 340, 'Quote Sent', -2, 7, 'Morning', 4, 3, 2480, '78759'],
  ['isabella-lewis', 'Isabella Lewis', 'isabella.lewis@example.com', '(512) 555-0108', 'Standard Cleaning', 120, 150, 'New', 0, 2, 'Afternoon', 1, 1, 760, '78751'],
  ['james-walker', 'James Walker', 'james.walker@example.com', '(512) 555-0199', 'Recurring Cleaning', 190, 230, 'Booked', null, 11, 'Morning', 3, 2, 1900, '78723'],
  ['charlotte-hall', 'Charlotte Hall', 'charlotte.hall@example.com', '(512) 555-0130', 'Post-Construction Cleaning', 360, 440, 'Quote Sent', 3, 14, 'Afternoon', 4, 3, 2620, '78735'],
]

export function createSeedState(baseDate = new Date()) {
  const seedDate = localDate(baseDate)

  const leads = leadTemplates.map((template, index) => {
    const [
      id,
      name,
      email,
      phone,
      service,
      estimateMin,
      estimateMax,
      status,
      followUpOffset,
      preferredOffset,
      preferredTime,
      bedrooms,
      bathrooms,
      squareFeet,
      zip,
    ] = template

    const createdOffset = -(index + 1)

    return {
      id,
      customer: { name, email, phone },
      service,
      property: { bedrooms, bathrooms, squareFeet, zip },
      estimate: { min: estimateMin, max: estimateMax },
      preferredDate: localDate(baseDate, preferredOffset),
      preferredTime,
      status,
      followUpAt: followUpOffset === null ? null : localDate(baseDate, followUpOffset),
      notes: index < 4
        ? [{ id: `${id}-note-1`, text: 'Customer prefers text updates.', createdAt: localTimestamp(baseDate, createdOffset, 15) }]
        : [],
      createdAt: localTimestamp(baseDate, createdOffset),
      updatedAt: localTimestamp(baseDate, createdOffset, 11),
      bookedAt: status === 'Booked' ? localTimestamp(baseDate, createdOffset, 14) : null,
    }
  })

  return { version: 1, seedDate, leads }
}
