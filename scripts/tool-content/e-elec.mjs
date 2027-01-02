export default {
  'resistor-color-code': {
    intro:
      'This calculator reads resistor colour bands in both directions. In decode mode you pick the colours of a 4, 5 or 6 band resistor and it multiplies the significant digits by the multiplier band to give the resistance; the tolerance band sets the allowed spread, so the panel also prints the low and high value of the range, and the sixth band is read as a temperature coefficient in ppm per kelvin. In encode mode you type a resistance and a tolerance and it returns the colour order, using two digits when the third digit is zero (a 4 band code) and three digits otherwise (a 5 band code). Both modes also show the nearest value from the E24 or E96 preferred series so you can see how close a real part sits to the number you asked for.',
    bullets: [
      'Resistance = significant digits × multiplier, with 2 digits for a 4 band code and 3 digits for 5 and 6 band codes.',
      'The tolerance band converts to the range shown in the panel: gold is ±5%, brown ±1% and violet ±0.1%.',
      'The sixth band is the temperature coefficient, in ppm/K, with brown 100 and blue 10 ppm/K.',
      'Encode mode maps a resistance to colours and reports the value the bands really decode to after rounding.',
      'The nearest E-series value chooses E96 for tolerances of 2% or tighter and E24 for looser parts.',
    ],
    steps: [
      'Pick Bands → value to read a resistor, or Value → bands to work in the other direction.',
      'Choose 4, 5 or 6 bands; the Band 3 and Temperature coefficient fields appear only when they are needed.',
      'Select the colour of each band from Band 1 onwards, then the Multiplier and the Tolerance band.',
      'Read the large figure for the resistance in ohms, kilohms or megaohms.',
      'Check Tolerance, Range and Nearest E-series value in the table below it.',
      'Switch to encode, type the value in Resistance (Ω) and pick a Tolerance to get the band colours back.',
    ],
    example:
      'A 4 band resistor with brown, black, red and gold decodes to 10 × 100 = 1 kΩ with a ±5% tolerance, a range of 950 Ω to 1.05 kΩ, and the nearest E24 value is also 1 kΩ. A 5 band part with yellow, violet, black, red and brown is 470 × 100 = 47 kΩ ±1%, its range runs from 46.53 kΩ to 47.47 kΩ and the nearest E96 value is 47.5 kΩ. In encode mode, typing 4700 with a gold tolerance returns yellow, violet, red, gold, while 330 with a brown tolerance returns orange, orange, brown, brown.',
    tips: [
      'Read bands from the end that has the tolerance band (gold or silver) closest to the edge; that is the right hand side.',
      'Gold and silver never appear as significant digits, which is how the calculator knows they belong to the multiplier or tolerance position.',
      'For a 1% part, look at the E96 suggestion: a value that is not on the series is usually rounded to the nearest stocked part.',
      'A zero ohm link has no meaningful tolerance reading, so a single black band is not decoded by the three, four or five band rules used here.',
    ],
    privacy: [
      'The band selections are processed by the script in your browser; nothing is sent to a server and no resistor database is queried.',
      'Nothing is stored between visits: reloading the page returns to the brown, black, red, gold 4 band example.',
      'The page keeps working offline once the app shell is cached, which makes it usable in a workshop with no network.',
      'The E-series tables are small constant arrays shipped with the page rather than downloaded results.',
    ],
    faqs: [
      ['How do I read a 5 band resistor?', 'The first three bands are the significant digits, the fourth is the multiplier and the fifth is the tolerance. Yellow, violet and black give 470, a red multiplier multiplies by 100 to reach 47 kΩ and a brown fifth band means ±1%.'],
      ['Why does the encode result sometimes not match my value exactly?', 'Colour bands only carry two or three significant digits, so a value such as 1234 Ω is rounded to 1.23 kΩ when it is encoded. The Decoded value row shows the resistance the returned colours actually represent.'],
      ['What does the temperature coefficient band mean?', 'On a 6 band resistor the last band states how much the resistance drifts per kelvin: brown is 100 ppm/K, red 50, orange 15, yellow 25, blue 10 and violet 5 ppm/K. A 100 ppm/K part drifts about 100 Ω per kelvin on a 1 kΩ resistor.'],
      ['Which series does the nearest-value suggestion use?', 'Tolerances of 2% or tighter use the E96 series and looser tolerances use E24. That is why a 47 kΩ ±1% part shows a nearest value of 47.5 kΩ while the same value at ±5% stays at 47 kΩ.'],
      ['Can it handle gold and silver multipliers?', 'Yes. Gold multiplies by 0.1 and silver by 0.01, which is how the low megohm and fractional values on wirewound parts are encoded. The encode mode refuses resistances below 0.1 Ω because they cannot be written with standard bands.'],
    ],
  },

  'ohms-law-calculator': {
    intro:
      'Ohm’s law ties together four quantities in any resistive circuit: voltage, current, resistance and power. Two of them are enough to determine the other two, so you fill in whichever pair you know (for example voltage and current, or resistance and power) and leave the other two empty. The calculator picks the matching rearrangement of V = I × R, P = V × I, P = I² × R and P = V² ÷ R, derives the missing values and prints the exact formulas it used in the description line, so you can check the working rather than trusting a black box.',
    bullets: [
      'From voltage and current: R = V ÷ I and P = V × I.',
      'From voltage and resistance: I = V ÷ R and P = V² ÷ R.',
      'From current and resistance: V = I × R and P = I² × R.',
      'From power with voltage, current or resistance: the remaining values are solved with the matching rearrangement.',
      'The formulas used are printed under the result so the arithmetic can be checked by hand.',
    ],
    steps: [
      'Clear the field you do not know and type the two values you do have.',
      'Leave any field blank if it is unknown; only two fields need a number.',
      'Read the large figure for the power dissipation in watts.',
      'Check the rows below for voltage, current, resistance and power.',
      'The line under the result names the formulas used for that particular pair.',
      'To explore another combination, clear a field and enter a different one — the panel recalculates as you type.',
    ],
    example:
      'With 12 V across a 24 Ω resistor you type 12 in Voltage (V) and leave current and power empty: the current becomes 120 mA, the power 1.44 W and the description shows I = V ÷ R and P = V² ÷ R. With both voltage 12 V and current 0.5 A typed in, the resistance is 24 Ω and the power 6 W with the line V = I × R and P = V × I. Supplying 2 A and 50 W instead gives 25 V and 12.5 Ω through V = P ÷ I and R = P ÷ I².',
    tips: [
      'Enter current in amps, not milliamps: 20 mA is 0.02. The result rows convert back to mA for small values.',
      'Use the power figure to pick a resistor wattage: choose a rating at least double the calculated dissipation for reasonable margin.',
      'If two fields are inconsistent the calculator still solves from the pair you gave, so clear the field you do not trust first.',
      'Zero resistance and zero current are rejected where they would divide by zero, so you always get a finite number.',
    ],
    privacy: [
      'The four values are calculated by JavaScript right in your browser and are never posted anywhere.',
      'No circuit data is stored: reloading the page resets the example to 12 V and 0.5 A.',
      'The tool still works offline after the first visit, which makes it handy next to the bench with no signal.',
      'Nothing you type is shared with any component catalogue or vendor.',
    ],
    faqs: [
      ['Why did the current show as 120 mA instead of 0.12 A?', 'The result rows pick the unit that reads best. The calculation is exactly 0.12 A, shown as 120 mA; the voltage and power rows keep the same value with a friendlier unit.'],
      ['What happens if I fill in three or four fields?', 'The calculator uses the first two fields in the order voltage, current, resistance, power and ignores the rest, so the result always corresponds to the formulas shown in the description line.'],
      ['Can it solve from power and resistance alone?', 'Yes. Enter Power (W) and Resistance (Ω) and it computes V = √(P × R) and I = √(P ÷ R), which is the pair used when only the dissipation and the load are known.'],
      ['Does this work for AC circuits?', 'It applies to DC and to resistive AC where voltage and current are in phase. For reactive loads use impedance and the power factor instead, because the simple V = I × R relation only holds for the resistive part.'],
      ['Why is a zero value rejected?', 'Dividing by zero has no finite answer, so entering zero current with a voltage, or zero resistance with a current, is refused and the panel tells you which value must be greater than zero.'],
    ],
  },

  'voltage-divider-calculator': {
    intro:
      'A resistor divider turns a higher voltage into a lower one with two resistors. The calculator applies Vout = Vin × R2 ÷ (R1 + R2) and also reports the series current Vin ÷ (R1 + R2) and the power burned in each resistor, which matters as soon as the divider feeds anything more than a signal pin. The Solve for selector lets the same form run backwards: give a target output voltage and it finds the R1 or R2 you need. The panel shows both resistor values, so choosing a standard part close to the computed one is a quick edit away.',
    bullets: [
      'Vout = Vin × R2 ÷ (R1 + R2) for the output taken across R2.',
      'Divider current = Vin ÷ (R1 + R2), the same current flows through both resistors in series.',
      'Each resistor dissipates I² × R, which is why high supply voltages need resistors with a real power rating.',
      'Solving for R1 gives R2 × (Vin − Vout) ÷ Vout; solving for R2 gives R1 × Vout ÷ (Vin − Vout).',
      'The target output voltage must lie between 0 V and the input voltage, otherwise the panel explains why it cannot be solved.',
    ],
    steps: [
      'Enter the supply voltage in Input voltage (V).',
      'Type the top resistor in R1 (Ω) and the bottom resistor in R2 (Ω) for a normal forward calculation.',
      'Leave Solve for at Output voltage to read Vout, the divider current and the power in both resistors.',
      'To design a divider, switch Solve for to R1 or R2 and type the voltage you want in Target output voltage (V).',
      'The row for the resistor you solved for shows the exact value; round it to the nearest standard value and switch back to check Vout again.',
      'Watch Power in R1 and Power in R2 to pick a resistor power rating with margin.',
    ],
    example:
      'A 12 V supply with R1 = 10 kΩ and R2 = 4.7 kΩ gives an output of 3.8367 V, a divider current of 816 µA and 6.66 mW in R1 with 3.13 mW in R2. To produce 5 V from the same supply through a 4.7 kΩ bottom resistor the solver returns R1 = 6.58 kΩ, with 1.06 mA flowing and 7.45 mW dissipated in R1. For a 3.3 V output from 12 V with R1 fixed at 10 kΩ the required R2 is 3.793 kΩ.',
    tips: [
      'Keep the divider current at least ten times the current the load draws, or the load itself will pull the output voltage down.',
      'When designing backwards, land on a standard E24 value and re-check Vout: the solver gives the exact value, not a stocked one.',
      'Divider calculations assume no load. If the output feeds an analog input with a high impedance they stay accurate; driving a motor or LED will not.',
      'Check the power rows when the supply is above about 12 V, because small resistors easily exceed their 0.25 W rating.',
    ],
    privacy: [
      'All arithmetic runs inside your browser; the voltages and resistor values are never sent to a server.',
      'Nothing is saved between visits, and reloading returns to the 12 V, 10 kΩ, 4.7 kΩ example.',
      'The page works offline once it has been opened, so it can be used in a workshop without a connection.',
      'No BOM, vendor catalogue or external lookup is involved in the calculation.',
    ],
    faqs: [
      ['Why is my measured output lower than the calculated one?', 'The formula assumes an unloaded divider. A load in parallel with R2 lowers the effective bottom resistance, so the real output drops; keep the divider current much larger than the load current or buffer the output.'],
      ['How does the calculator solve for R1?', 'Rearranging Vout = Vin × R2 ÷ (R1 + R2) gives R1 = R2 × (Vin − Vout) ÷ Vout. For 5 V from 12 V with R2 = 4.7 kΩ that is 4700 × 7 ÷ 5 = 6.58 kΩ.'],
      ['Why does it reject a target output above the input voltage?', 'A passive divider can only attenuate. If the target equals or exceeds Vin the required resistance becomes zero or negative, which no pair of real resistors can produce.'],
      ['Does the current through both resistors differ?', 'No. In a series divider the same current flows through R1 and R2, which is why the tool reports one divider current and applies it to both power rows.'],
      ['Can I use the outputs as a potentiometer setting?', 'Yes. If you replace R1 and R2 with the two halves of a potentiometer, the same ratio applies with R1 + R2 equal to the total track resistance, and the current row tells you the standing current the pot will draw.'],
    ],
  },

  'led-resistor-calculator': {
    intro:
      'An LED needs a series resistor to limit its current. The calculator subtracts the forward voltage of the LED (or of every LED in a series string) from the supply voltage to find the voltage left across the resistor, then divides it by the target current: R = (Vs − n × Vf) ÷ I. The dissipation in that resistor is I² × R, and because resistors come in standard values the tool also suggests the next higher E12 value and recalculates the current that will actually flow with it. That last row is the honest number, since rounding up slightly reduces the current through the LED rather than exceeding it.',
    bullets: [
      'Resistance = (supply voltage − number of LEDs × forward voltage) ÷ LED current in amps.',
      'Power in the resistor is I² × R, useful for choosing a 0.125 W, 0.25 W or larger part.',
      'The next higher E12 value is suggested so the LED current never goes above the target.',
      'Actual current is recalculated with that E12 resistor, which is the value the circuit will really see.',
      'A supply voltage below the total forward voltage is rejected with a clear message instead of a negative resistance.',
    ],
    steps: [
      'Enter the supply voltage in Supply voltage (V).',
      'Type the forward voltage of one LED in LED forward voltage (V) — 2 V for red, 3.1 V for blue or white is typical.',
      'Enter the desired current in LED current (mA).',
      'Set LEDs in series to the number of LEDs in the string; leave it at 1 for a single LED.',
      'Read the large figure: it is the E12 resistor value to use.',
      'Check Required resistance, Power in resistor, Actual current and the power with the E12 value before building the circuit.',
    ],
    example:
      'A single 2 V red LED at 20 mA from a 12 V supply needs (12 − 2) ÷ 0.02 = 500 Ω, which dissipates 200 mW. The next E12 value is 560 Ω, and with that resistor the current falls to 17.9 mA while the resistor dissipates 179 mW. A 5 V supply with a 2.1 V LED at 15 mA needs 193.3 Ω, rounded to 220 Ω for 13.2 mA. Three 3.1 V LEDs in series from 12 V at 20 mA need 135 Ω, rounded up to 150 Ω for 18 mA with 48.6 mW in the resistor.',
    tips: [
      'The next higher E12 value lowers the current a little; if the LED looks dim, check whether the forward voltage figure matches the actual part before dropping back.',
      'Resistor power matters: 200 mW in a 0.125 W part will overheat it, so pick a 0.5 W resistor or split the resistor into two in series.',
      'For a long series string, the supply voltage must exceed the sum of the forward voltages with some headroom for the resistor.',
      'Cheap LEDs vary widely in forward voltage, so measure one at the intended current rather than trusting the datasheet maximum.',
    ],
    privacy: [
      'The supply voltage, forward voltage and current are calculated inside your browser and never leave the machine.',
      'No component catalogue is queried: the E12 values are a small built-in list.',
      'Reloading the page returns the defaults, so nothing is retained between uses.',
      'The page works offline once loaded, which is useful at a bench with no network connection.',
    ],
    faqs: [
      ['Why suggest the next higher E12 resistor instead of the nearest one?', 'Rounding down would push more current than the LED is rated for. Rounding up keeps the current at or below the target, and the Actual current row shows exactly how much lower it ends up.'],
      ['How do I calculate several LEDs in series?', 'Set LEDs in series to the number of LEDs. The tool subtracts n × Vf from the supply before dividing by the current, so three 3.1 V LEDs from 12 V leave 2.7 V across the resistor.'],
      ['What if the required resistance comes out zero or negative?', 'That means the supply is not higher than the total forward voltage. The panel refuses the calculation and says so, since no resistor can make a string of LEDs conduct under those conditions.'],
      ['Does the tool account for the LED forward voltage changing with current?', 'No. It uses the forward voltage you enter as a constant. Real diodes shift a little with current and temperature, which is why a slightly higher resistor or a small adjustable trim is common in production.'],
      ['Can I drive several LEDs in parallel from one resistor?', 'Not recommended: small differences in forward voltage make one LED take most of the current. Use a separate resistor per LED, or the series string option here so every LED carries the same current.'],
    ],
  },

  'parallel-resistor-calculator': {
    intro:
      'This calculator reduces any list of resistors to a single equivalent value, in series, in parallel, or both at once. In series the values simply add; in parallel the reciprocals add, so the total is 1 ÷ (1/R1 + 1/R2 + …) and always comes out smaller than the smallest resistor in the list. The panel reports the count, the series total, the parallel total, the smallest resistor, and the nearest E24 value for each total so you can see which standard part to reach for. When exactly two resistors are entered it also prints the R1 × R2 ÷ (R1 + R2) shortcut next to the reciprocal formula as a sanity check.',
    bullets: [
      'Series total = R1 + R2 + … — the resistances simply add.',
      'Parallel total = 1 ÷ (1/R1 + 1/R2 + …) and is always below the smallest resistor entered.',
      'With exactly two resistors the shortcut R1 × R2 ÷ (R1 + R2) is shown alongside the reciprocal result.',
      'The nearest E24 value is suggested for both totals, so the equivalent resistance can be matched to a stocked part.',
      'Entries can be written in ohms or with a k or M suffix; zero and non-numeric tokens are rejected with a clear message.',
    ],
    steps: [
      'Type the resistor values into Resistors (Ω), separated by commas, spaces or new lines.',
      'Use the Mode selector to lead the result with the parallel total, the series total, or both.',
      'Read the large figure: it is the equivalent of the selected combination.',
      'Check the table for the count, both totals and the smallest resistor in the list.',
      'Look at Nearest E24 (parallel) and Nearest E24 (series) to pick a standard value for the network.',
      'Add or remove a value and the panel updates immediately.',
    ],
    example:
      'The three resistors 100 Ω, 220 Ω and 470 Ω in parallel come to 59.98 Ω, and in series to 790 Ω with 100 Ω as the smallest part. Two 1 kΩ resistors in parallel give 500 Ω — confirmed by the shortcut row — and 2 kΩ in series. Typing 10k and 4.7k in series mode returns 14.7 kΩ while the parallel total is 3.197 kΩ, whose nearest E24 value is 3.3 kΩ.',
    tips: [
      'A parallel combination is a good way to hit a value you do not stock: two equal resistors in parallel halve the value, three give a third.',
      'When two parallel resistors differ by more than ten to one, the result is dominated by the smaller one, so precision on the large resistor hardly matters.',
      'The nearest E24 suggestion is convenient, but remember that putting two parts in parallel multiplies the tolerance errors; the total tolerance is smaller than either part.',
      'Use the k and M suffixes to avoid counting zeros: 4.7k is 4700 Ω and 1M is one megaohm.',
    ],
    privacy: [
      'The resistor list is parsed and summed inside your browser tab; no value is posted anywhere.',
      'Nothing is saved between visits, so reloading returns to the 100, 220, 470 example.',
      'The E24 table is a small constant shipped with the page, not a downloaded catalogue.',
      'The calculator keeps working offline after the first load, which suits bench work without a connection.',
    ],
    faqs: [
      ['Why is the parallel result smaller than every resistor in the list?', 'Each extra parallel path offers another route for current, so the total conductance grows and the equivalent resistance must fall. For 100, 220 and 470 Ω the parallel result is 59.98 Ω, below the 100 Ω smallest part.'],
      ['How is the parallel value calculated?', 'The reciprocals are summed and inverted: 1 ÷ (1/R1 + 1/R2 + …). For two 1000 Ω resistors that is 1 ÷ (0.001 + 0.001) = 500 Ω, which matches the shortcut row R1 × R2 ÷ (R1 + R2).'],
      ['What does the two-resistor shortcut row mean?', 'When the list has exactly two entries the calculator also evaluates R1 × R2 ÷ (R1 + R2), the form most people remember. It is algebraically identical to the reciprocal formula and is printed as a check.'],
      ['Can I mix series and parallel in one calculation?', 'Not directly. Reduce each series branch to its total with the series mode, then enter those totals into the parallel mode, or the reverse. That covers any two-level network.'],
      ['Why was 10k rejected or converted?', 'A trailing k multiplies by 1000 and M by a million, so 10k becomes 10000 Ω and 4.7k becomes 4700 Ω. Tokens such as abc, or values of zero and below, are rejected because they do not describe a resistor.'],
    ],
  },

  'capacitor-code-decoder': {
    intro:
      'Ceramic and film capacitors carry a compact code instead of a full value. A three-digit code such as 104 means 10 followed by four zeros picofarads, a two-digit code such as 47 is already in picofarads, and a letter marks the tolerance. This decoder reads all of those forms, converts the result to picofarads, nanofarads and microfarads, and shows the tolerance range so you can see the minimum and maximum capacitance the part is allowed to have. It also understands a trailing voltage code such as 1H, which means 50 V, and decimal notation like 4n7 for 4.7 nF.',
    bullets: [
      'Three-digit codes: the first two digits times 10 to the power of the third, in picofarads, so 104 is 100 nF.',
      'A third digit of 9 means ×0.1, the EIA convention that makes 229 equal 2.2 pF.',
      'Two-digit codes are already in picofarads, and 4n7 style notation is read with the unit letter.',
      'Tolerance letters are decoded: J is ±5%, K ±10%, M ±20%, with B, C and D as absolute pF tolerances.',
      'An optional voltage code such as 1H is read as 1 × 10 × 5.0 = 50 V using the EIA letter table.',
    ],
    steps: [
      'Type the marking into Capacitor code; 104 is the default and 47 or 4n7 are also accepted.',
      'Choose the tolerance letter written after the code, or leave it at Not marked.',
      'If the part also carries a voltage code such as 1H or 2A, type it in Voltage code (optional).',
      'Read the large figure: it is the capacitance in the friendliest unit.',
      'Check the rows for picofarads, nanofarads, microfarads, tolerance and the tolerance range.',
      'Change the code to decode another part — the panel refreshes as you type.',
    ],
    example:
      'The code 104 with a K tolerance is 100,000 pF, shown as 100 nF and 0.1 µF, with a ±10% range of 90 nF to 110 nF. The code 105 is 1 µF. The code 103 with a J tolerance and a 1H voltage code is 10 nF ±5%, range 9.5 nF to 10.5 nF, rated 50 V. A two-digit 47 with an M tolerance is 47 pF ±20%, ranging from 37.6 pF to 56.4 pF, and 4n7 is 4.7 nF.',
    tips: [
      'Codes with a letter in the middle like 4n7 or 2u2 are used on small parts where three digits would not fit; the letter is the decimal point and the unit.',
      'If a part is marked 47 without any letter it is picofarads, not nanofarads, which is the most common misreading.',
      'The third digit 9 is a special case: 479 is 4.7 pF, not 47 pF, because the 9 stands for ×0.1.',
      'Film capacitors often print the value directly as 100n or 470nJ, which the decoder also accepts through the unit notation.',
    ],
    privacy: [
      'The code is decoded by JavaScript in your browser; no component lookup is sent over the network.',
      'Nothing is stored between visits, so the page opens again on the 104 example.',
      'The tolerance and voltage letter tables are small constants inside the page rather than downloaded data.',
      'The decoder works offline once the page has loaded, which is handy when the parts bin is in a workshop without signal.',
    ],
    faqs: [
      ['What capacitor is 104?', 'It is 10 × 10⁴ picofarads = 100,000 pF, which is 100 nF or 0.1 µF. The same marking on a different body is the same value; only the tolerance letter and voltage code change between parts.'],
      ['How do I read a tolerance letter?', 'J is ±5%, K ±10% and M ±20% — the three most common markings. B, C and D give absolute tolerances of ±0.1, ±0.25 and ±0.5 pF, which are used on small picofarad parts. Z means +80% and −20%.'],
      ['Why is the third digit 9 different?', 'In the EIA convention a third digit of 9 stands for a multiplier of 0.1 rather than 10⁹, so 229 means 22 × 0.1 = 2.2 pF. Without that rule small picofarad values could not be written in three digits.'],
      ['How does the voltage code work?', 'A code like 1H combines a decade digit with a letter from the EIA table: 1H is 1 × 10 × 5.0 = 50 V, 2A is 100 V and 2E is 250 V. The leading digit scales the letter value by powers of ten.'],
      ['What is the tolerance range used for?', 'It shows the smallest and largest capacitance the part may have. For a 100 nF ±10% capacitor the range is 90 nF to 110 nF, which is the pairing you would expect in an RC timing or filter calculation.'],
    ],
  },

  'awg-wire-gauge-calculator': {
    intro:
      'American Wire Gauge is a logarithmic scale where each step of three reduces the diameter by about half. This calculator applies the standard copper formula d(in) = 0.005 × 92^((36 − n) ÷ 39) to turn a gauge number into a diameter in inches and millimetres, then derives the cross-sectional area and the resistance per metre using the resistivity of copper, 1.72 × 10⁻⁸ Ω·m. A conservative chassis-wiring ampacity from a small fixed table is shown as well, so you get both the geometry and the practical current limit in one place.',
    bullets: [
      'Diameter in inches = 0.005 × 92^((36 − gauge) ÷ 39), then multiplied by 25.4 for millimetres.',
      'Cross-section = π × (diameter in mm ÷ 2)², in square millimetres.',
      'Resistance per metre = ρ ÷ area using copper at 1.72 × 10⁻⁸ Ω·m, with a per 100 m figure alongside.',
      'Ampacity comes from a small fixed table of conservative chassis-wiring values, rounded to the next thinner gauge.',
      'Gauges outside the −3 to 40 range are rejected, and gauges thinner than the table stop at 1 A.',
    ],
    steps: [
      'Enter the wire gauge number in AWG gauge; 18 is the default and is a common hookup wire size.',
      'Read the large figure for the conductor diameter in millimetres.',
      'Check Diameter (in) if you are matching a datasheet quoted in inches.',
      'Use Cross-section (mm²) and Resistance per metre when sizing drops, fuses or a voltage drop calculation.',
      'Look at Ampacity (chassis wiring) for a first-pass current limit, remembering it is a conservative guide.',
      'Try one gauge up or down to see how quickly diameter and resistance move.',
    ],
    example:
      'AWG 18 has a diameter of 1.024 mm (0.0403 in), a cross-section of 0.823 mm², a resistance of 0.0209 Ω per metre and a chassis-wiring ampacity of 10 A. AWG 24 comes out at 0.511 mm across, 0.205 mm², 0.084 Ω per metre and 3.5 A. AWG 10 is 2.588 mm across with 5.261 mm² of copper, 0.00327 Ω per metre and a 35 A table value.',
    tips: [
      'Temperature affects resistance: this uses the 20 °C resistivity of copper, so hot wire in a tight bundle will measure higher.',
      'Stranded wire is specified by the same AWG but the overall diameter is larger than the copper figure shown here.',
      'Use the resistance per 100 m to estimate voltage drop: multiply by the current and add the return conductor length.',
      'The ampacity column is a conservative chassis-wiring guide. For mains, automotive harnesses or long runs, follow the code and derate for bundling.',
    ],
    privacy: [
      'The gauge is converted with a formula evaluated in your browser and never leaves the device.',
      'No lookup table is fetched from the network; the resistivity constant and ampacity table are built into the page.',
      'Reloading the page returns the default AWG 18 example and nothing is retained.',
      'The tool keeps working offline once the page has been cached, so it can be used in a garage with no signal.',
    ],
    faqs: [
      ['How do I convert AWG to square millimetres?', 'First get the diameter from d(in) = 0.005 × 92^((36 − n) ÷ 39), multiply by 25.4 for millimetres, then use π × (d ÷ 2)². For AWG 18 that gives 1.024 mm and 0.823 mm².'],
      ['Why does the resistance go up with higher gauge numbers?', 'Higher AWG numbers mean thinner wire. Each three steps halve the area, so the resistance per metre roughly doubles every three steps: AWG 18 is 0.0209 Ω/m and AWG 24 is 0.084 Ω/m.'],
      ['What is the ampacity column based on?', 'It is a small fixed table of conservative chassis-wiring values, rounded to the next thinner gauge when the exact gauge is missing. It ignores bundling, insulation temperature and altitude, so treat it as a first pass rather than a certification.'],
      ['Does it work for other metals?', 'The geometry is the same, but the resistance figure uses copper at 1.72 × 10⁻⁸ Ω·m. Aluminium has about 1.6 times that resistivity, so scale the per-metre figure accordingly if you are working with aluminium wire.'],
      ['Can I enter a fractional AWG?', 'The formula accepts any number, including fractional gauges, and the ampacity table falls back to the next thinner tabulated gauge. The range is limited to −3 to 40, which covers every practical hookup and power cable.'],
    ],
  },

  'pcb-trace-width-calculator': {
    intro:
      'This is the IPC-2221 trace-width relation, the formula most PCB designers use for a first-pass copper sizing. Given the current, the allowed temperature rise and the copper weight, it computes the required cross-section A in square mils as (I ÷ (k × ΔT^0.44))^(1 ÷ 0.725), with k = 0.048 for an external layer and 0.024 for an internal one. The width follows from dividing that area by the copper thickness of 1.378 mil per ounce. Results are shown in both millimetres and mils, along with the cross-section, so the number can be compared directly with a footprint or a fab rule.',
    bullets: [
      'IPC-2221: A (mil²) = (I ÷ (k × ΔT^0.44))^(1 ÷ 0.725).',
      'k is 0.048 for an external layer and 0.024 for an internal layer — internal traces need about twice the copper.',
      'Width (mil) = A ÷ (1.378 × copper weight in oz), converted to millimetres at 0.0254 mm per mil.',
      'The temperature rise is the allowed heating of the trace above ambient, not the ambient temperature itself.',
      'All three numeric inputs must be greater than zero; anything else is rejected with a message.',
    ],
    steps: [
      'Enter the maximum current in Current (A).',
      'Type the allowed heating in Temperature rise (°C) — 10 °C is the usual default.',
      'Set the copper thickness in Copper weight (oz): 1 oz is standard, 2 oz for heavier power layers.',
      'Pick External layer or Internal layer under Layer.',
      'Read the large figure for the trace width in millimetres and check the mil row for the imperial value.',
      'Try an internal layer to see how much wider the same current needs to be.',
    ],
    example:
      'At 1 A with a 10 °C rise on 1 oz copper an external trace comes out at 11.83 mil, which is 0.3 mm, with a 16.3 mil² cross-section. The same current on an internal layer needs 30.76 mil — 0.781 mm — because k drops from 0.048 to 0.024. Raising the current to 3 A and allowing a 20 °C rise on 2 oz external copper gives 17.67 mil, or 0.449 mm, with 48.7 mil² of copper.',
    tips: [
      'A little extra temperature rise is cheap to allow on short traces; going from 10 °C to 20 °C cuts the width noticeably.',
      'Solder mask reduces the cooling effect, so treat the external figure as optimistic on a masked board.',
      'For high current paths add vias in parallel and keep the trace short rather than making one very wide trace.',
      'Round up to a sensible grid and remember manufacturing minimums for your fab house may already be wider than the calculation.',
    ],
    privacy: [
      'The calculation is a formula evaluated in your browser, so the current and temperature figures are never sent anywhere.',
      'Nothing is stored: reloading the page returns to 1 A, 10 °C and 1 oz.',
      'The tool works offline once the app shell has been cached, which is convenient at the bench.',
      'No manufacturer design rule is queried; the constants of IPC-2221 are written into the page.',
    ],
    faqs: [
      ['What is the IPC-2221 formula used here?', 'A (mil²) = (I ÷ (k × ΔT^0.44))^(1 ÷ 0.725), where k is 0.048 external or 0.024 internal. Width is the area divided by copper thickness, 1.378 mil per ounce.'],
      ['Why do internal layers need wider traces?', 'Heat cannot escape as easily through the board, so the same current produces a higher temperature rise. The internal constant is half the external one, which roughly doubles the copper area needed.'],
      ['What does the temperature rise mean?', 'It is how much warmer the trace is allowed to get above the surrounding board. It is not the ambient temperature: 10 °C rise in a 25 °C room means the trace can reach 35 °C.'],
      ['Does this account for solder mask or adjacent copper?', 'No. IPC-2221 assumes a simple model of heat transfer. Solder mask and nearby copper change the cooling, so treat the result as a starting point and add margin on critical power paths.'],
      ['How do I convert the result to ounces or mils?', 'The panel already shows both millimetres and mils. Copper weight enters through the thickness of 1.378 mil per ounce, so 2 oz copper is twice as thick and needs half the width for the same cross-section.'],
    ],
  },
};
