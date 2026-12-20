## 1. Wireless HDMI

You probably have an HDMI cable lying around somewhere

So you know the drill

Get behind the monitor, untangle the cable, plug it in, then figure out where to hide the rest of it

Well, good news

You could've saved yourself the trouble

HDMI's had wireless support this whole time

You might be thinking of a Bluetooth showerhead

Completely different thing

Let me explain

## 2. Wait, why does this work?

Obviously nobody put a radio in the HDMI cable

The wireless part is an accident

The cable gives off radio waves

![HDMI cable and connector](/assets/remote_hdmi/hdmi.png){:width="1672" height="941" loading="lazy"}

Some of those waves leak out right where the cable meets the plug, others along the cable itself

Your computer has a whole bunch of ones and zeros to get across to your monitor

The cable carries them as electrical signals

Now, I could just say that running current through a wire creates a magnetic field and that's where the radio waves come from

That leaves out a pretty important detail

A steady current creates a magnetic field too<br>
With HDMI, the voltage and current change very quickly as the picture goes down the wire, and the electric and magnetic fields around the wire change with them

If you cut open an HDMI cable you'll find wires in pairs

It's the voltage difference between the two wires that carries the information<br>
That's called differential signaling

When equal currents flow in opposite directions, a lot of what the two wires radiate cancels out at a distance

Imagine looking straight down the wires<br>
On the left, ⊙ means the current is coming toward you<br>
On the right, ⊗ means it's going away from you

Now draw a straight line through the centers of both wires

Along that line, the two magnetic fields point the same way between the wires and opposite ways outside them

![Magnetic fields around two parallel wires carrying equal currents in opposite directions](/assets/remote_hdmi/field.png){:width="1456" height="772" loading="lazy"}

In a real cable the wires can be slightly different lengths, and they take slightly different paths to the pins inside the connector

So the cancellation isn't perfect

What goes down the cable changes with the picture on the monitor<br>
Some of that difference can make it out into the air

Which got me wondering

If I picked that up with an antenna and an SDR, would I have wireless HDMI?

## 3. Who else has tried this?

As it turns out, the radio nerds got here a while ago

I read some of their work and tried it for myself

[Wim van Eck wrote about this in 1985](https://doi.org/10.1016/0167-4048%2885%2990046-X)

There was no HDMI back then<br>
He was picking up emissions from a CRT monitor and getting the picture back

Fast forward to [Deep-TEMPEST by Santiago Fernández and colleagues (2024)](https://doi.org/10.1145/3697090.3697094)

They looked at pictures reconstructed from HDMI emissions and measured how much easier the text was to read with deep learning

So what did I need to try this myself?

## 4. What I used

An antenna, a cable, a laptop and an SDR

Also a monitor and an HDMI cable going to a computer<br>
That can be the laptop itself or a second machine

One catch with the SDR

The cheap one did pick something up, but for the 1920×1080 picture I had in mind, I ended up needing a much more expensive one

### 4.1. What's an SDR?

SDR stands for software-defined radio

The short version is that it takes the analog signal the antenna picks up and turns it into numbers your computer can work with

The part that actually does the conversion is called an ADC

So what's the *software* part doing in the name?

Some of the work a radio used to do with dedicated circuits now happens in software

Think of an ordinary radio<br>
What eventually comes out of the speaker is sound

What I saved on my laptop was the signal before it ever got that far<br>
That meant I could reopen the recording and play around with it long after I'd given the hardware back

Anyway, time to try out wireless HDMI

## 5. Things I tried and things that went wrong

### 5.1. The general idea

Frequency search → Rows and columns → Raster → Corrections → Picture

![Early measurements comparing two display modes](/assets/remote_hdmi/mode-comparison.png){:width="2080" height="1120" loading="lazy"}

First I had to figure out where on the dial the signal was coming through clearly

Then I had a long string of numbers and a rectangular screen<br>
I had to work out how those numbers fit into rows and columns

That grid of pixels is the raster

Once I had a picture I could make corrections and see if it got any clearer

That's the general idea

### 5.2. Round one with the RTL-SDR was a reality check

![Horizontal and vertical stripes on the test screen](/assets/remote_hdmi/bands.png){:width="2880" height="610" loading="lazy"}

![The 800×600 result from the RTL-SDR](/assets/remote_hdmi/rtl-800x600.png){:width="800" height="600" loading="lazy"}

I started with horizontal and vertical stripes

I could sort of see the horizontal ones<br>
I could barely see the vertical ones

I tried horizontal stripes 90 pixels thick and then 135 pixels thick

The bright bands in the picture changed when I changed the width of the stripes<br>
I couldn't have told you how many pixels thick they were just from looking at the result, though

So I dropped the resolution all the way down to 800×600

That picture up there is a four-second average<br>
You can make out one big horizontal stripe

Ten seconds ought to look better, right?

It got blurrier

The stripe on my monitor hadn't moved an inch<br>
The one in the picture I was getting back had been drifting the whole time

That puts a white pixel in one spot in one frame and a black pixel in the same spot in the next<br>
Average them and the edge goes gray

I made the white stripe on the left move up a little each frame<br>
The middle panel is the average of every frame so far

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="/assets/remote_hdmi/drift-still.png">
  <img src="/assets/remote_hdmi/drift.gif" alt="A moving stripe, its running average and the brightness profiles of both" width="1120" height="575" loading="lazy">
</picture>

On the right, the mint line shows the brightness of the stripe on the left and the orange line shows the average

Pick a height <var>y</var><br>
In frame <var>k</var>, the brightness there is <var>I<sub>k</sub>(y)</var><br>
Here's the average over <var>N</var> frames

![Average brightness at height y over N frames](/assets/remote_hdmi/mean.svg){:.equation}

If the noise is independent from frame to frame and has the same variance in each one, averaging three frames brings its standard deviation down to 1/√3 of what it was

That's about a 42% drop on paper<br>
When I tried a separate three-frame average later I measured about 41%

Here <var>σ</var> is the standard deviation of the noise in one frame

![Noise standard deviation divided by the square root of N, a 42.3% drop for three frames](/assets/remote_hdmi/noise.svg){:.equation}

Something else threw me off the first time I opened one of the images I'd saved

How'd I get a picture that tall and skinny out of a widescreen monitor?

The array I was working with was 1,125 rows tall and about 24 columns wide<br>
I'd saved one pixel per entry

So I was looking at the shape of my array

### 5.3. Round two, hunting for a signal with the HackRF Pro

I'd been stuck on the RTL-SDR for a while when I found out a friend of mine happened to have a HackRF Pro

So I “borrowed” it

It could take over ten times as many samples a second<br>
I figured that ought to do it

The first file I opened was actually an old RTL-SDR recording of the 135-pixel stripes

I'd changed the software as well as the radio<br>
I wanted to see what the new program would make of the old file

Same stripes as before

This time I put some really big text on the screen

![The test card I put on the monitor](/assets/remote_hdmi/test-card.png){:width="1920" height="1080" loading="lazy"}

Here's what I had on my monitor

I used the complex I/Q recording from the HackRF Pro<br>
This time **I lined up 297 frames against the original test card before averaging them**

Remember how ten seconds looked worse than four on the RTL-SDR?

The stripes had been sliding around<br>
This time the same letter landed in the same place

Here's what that looks like with just three frames of the first T in TEMPEST

![Three copies of a T averaged with and without alignment](/assets/remote_hdmi/alignment.png){:width="1456" height="785" loading="lazy"}

In the top row the stem of the T lands in three different places, so the average gives you three faint lines

In the bottom row all three land in the same place and you get one white line

Take a point halfway down the stem of the T<br>
Let's call its original brightness <var>μ</var> and the noise in each frame <var>ε<sub>k</sub></var>

![Average of 297 frames equals the original brightness plus the mean of the noise terms](/assets/remote_hdmi/stack.svg){:.equation}

The same <var>μ</var> is there in all 297 frames, so it survives the average intact

Assuming independent noise with the same variance in every frame, the standard deviation of the noise in the average works out to about 5.8% of the single-frame value

![One over the square root of 297 is approximately 0.058](/assets/remote_hdmi/ratio.svg){:.equation}

I left the test card up and averaged those 297 frames

### 5.4. I can see it!

![The 297-frame average of the test card](/assets/remote_hdmi/test-result.png){:width="1920" height="1080" loading="lazy"}

There it is

I've finally got wireless HDMI

Well, if I squint

The first three lines on my monitor read TEMPEST, TEST 1234 and ABCDE 67890<br>
The type gets smaller as you go down

I could make out the shapes of the big letters at the top<br>
By the time I got down to THE QUICK BROWN FOX I could barely tell one letter from the next

Then again, I'm the one who typed TEST 1234

I already knew what it was supposed to say, and I'd used the original picture to line up those 297 frames

So this picture doesn't tell me how much I could read off a screen I'd never seen before

### 5.5. I can read the numbers now

I could barely make out the letters in that 297-frame average<br>
Later on, with the picture updating live, I could read the numbers all the way down on the third line

Here's what I got with PCA

![Black and white bands breaking up the letters in the fixed-axis PCA image](/assets/remote_hdmi/pattern-pca.png){:width="1920" height="1080" loading="lazy"}

Look at the first T in TEMPEST<br>
Halfway down the same stroke you've already gone from white to black and back again a few times

The rectangles on either side have the same stripes running through them

Here's the envelope view

![The envelope view with continuous strokes in TEMPEST, TEST 1234 and ABCDE 67890](/assets/remote_hdmi/pattern-envelope.png){:width="1920" height="1080" loading="lazy"}

You can follow the stem of that T all the way down now

You can tell the 2 from the 3 in TEST 1234 and read ABCDE 67890 underneath<br>
The letters in THE QUICK BROWN FOX still run together in places

So what's an envelope?

In the animation below I'm only changing the phase of the orange wave

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="/assets/remote_hdmi/envelope-still.png">
  <img src="/assets/remote_hdmi/envelope.gif" alt="The orange wave shifts in phase as the line rotates, while the mint envelope stays put" width="1160" height="560" loading="lazy">
</picture>

The solid mint curve tracing the top of the wave is the envelope <var>A(t)</var><br>
The dashed curve underneath is <var>−A(t)</var>

Keep an eye on the vertical dotted line<br>
The orange dot goes up and down while the mint dot sits at 1

On the left I've drawn the signal at that instant as a rotating stick<br>
Its length <var>A</var> is the amplitude and its angle <var>θ</var> from the horizontal is the phase

The tip has coordinates <var>x</var> and <var>y</var>

![x equals A times cosine theta, y equals A times sine theta](/assets/remote_hdmi/coordinates.svg){:.equation}

The height of the orange dot on the right is the horizontal coordinate <var>x</var> of the tip on the left

When the stick points straight up, <var>x</var> is zero<br>
The stick is still one unit long

Square the two coordinates and add them together and the angle drops out

![x squared plus y squared equals A squared because cosine squared plus sine squared equals one](/assets/remote_hdmi/identity.svg){:.equation}

Plot the length of that stick over time and you get the solid mint line on the right

![A of t is the square root of x squared plus y squared at time t](/assets/remote_hdmi/envelope.svg){:.equation}

Now turn the stick halfway around<br>
Its horizontal coordinate goes from 1 to −1, but its length is 1 either way

Go back and look at the original test card

I put TEST 1234 in black on a white background<br>
It's the only line I did that with

Here it comes out white on black like everything else

The contrast between the letters and the background held up better as the phase changed, but I lost track of which one had been brighter to begin with

## 6. A closer look at what went wrong

### 6.1. In RF, whoever has the most money wins

My main takeaway from the RTL-SDR V3 and the HackRF Pro was that if I wanted a nicer picture I was going to have to spend more money

I was getting 2.4 MS/s out of the RTL-SDR V3, or 3.2 MS/s if I really pushed it

The HackRF Pro goes up to 40 MS/s and I got a much cleaner picture out of it

So why could I see horizontal stripes but barely any vertical ones?

In my first RTL-SDR test I was getting about 21 samples per line

With a horizontal white stripe, a whole row is white<br>
Take a look anywhere along that row and it's white

With a vertical stripe you go from black to white for a bit and then right back to black

If you only check 21 spots across a row of 1,920 pixels, you can miss the white bit altogether

Did the HackRF Pro get all 1,920?

Nope

![A desktop with window outlines visible and small text blurred](/assets/remote_hdmi/desktop.png){:width="1920" height="1080" loading="lazy"}

That's my regular desktop<br>
I can more or less tell where the windows are, but I couldn't tell you what the little text inside them says

The file really is 1920×1080

I'm the one who stretched it to that size

At that point the image I was working with was only about 354 columns wide<br>
The program filled in the gaps using the brightness of neighboring columns to get to 1,920

That's interpolation

If two strokes of a letter have already blurred into one, making it bigger just gives you a bigger blurry stroke

Say the pixel on the left has brightness <var>I<sub>0</sub></var> and the one on the right has brightness <var>I<sub>1</sub></var><br>
Halfway between them you take half of each

In the equation below, <var>α</var> = 0 is the left end and <var>α</var> = 1 is the right

![Brightness equals the weighted sum of the two neighboring values for alpha between zero and one](/assets/remote_hdmi/interpolation.svg){:.equation}

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="/assets/remote_hdmi/interpolation-still.png">
  <img src="/assets/remote_hdmi/interpolation.gif" alt="Two separate strokes and their brightness profiles before and after linear interpolation" width="1008" height="634" loading="lazy">
</picture>

See the black gap between the two white lines on the left?

If the only two readings I have are from the white lines, then <var>I<sub>0</sub></var> = <var>I<sub>1</sub></var> = 1<br>
Every value I calculate between them is going to be 1 too

Plot brightness as height and you can see the entire valley between those two peaks fill in

### 6.2. The problem with PCA

Something weird kept happening with PCA

I'd get a picture, then I'd lose it<br>
I started counting the seconds between dropouts and they were oddly regular

PCA stands for principal component analysis

Project the data onto an axis and look at how spread out the points are<br>
The direction that gives you the most variance is the first principal component

When I looked into the disappearing picture, the signal was still just as strong

It was getting hard to tell the letters apart from the background along the axis PCA had picked

Imagine watching the shadow of a stick as it turns through 360 degrees

At some point the shadow disappears, right?

More precisely, say you're only measuring how wide the shadow is<br>
The shadow could run all the way up the page and still have practically zero width

For a stick of length <var>L</var> at an angle <var>θ</var> to the horizontal, the tip's horizontal coordinate <var>x</var> is

![x equals L times cosine theta, which vanishes at pi over two](/assets/remote_hdmi/projection.svg){:.equation}

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="/assets/remote_hdmi/projection-still.png">
  <img src="/assets/remote_hdmi/projection.gif" alt="A rotating stick and the cosine curve traced by its horizontal projection" width="1120" height="548" loading="lazy">
</picture>

The orange line is <var>|x|</var> long<br>
When the stick swings over to the left the graph on the right goes negative

![Yellow bollards with almost no visible shadows at Lāhainā Noon](/assets/remote_hdmi/lahaina-noon-bad-cgi-scaled.jpeg){:width="1918" height="2560" loading="lazy" class="portrait"}

This is exactly what it reminded me of

The yellow posts are still standing there<br>
Where'd the shadows go?

In my case this was happening about once every five seconds

That's why I tried the envelope view you saw earlier

I checked the logs<br>
The signal kept coming in while the picture faded and the program hadn't dropped a single block of data

Eventually those dropouts got a lot less frequent

Whether a letter would stay put was a separate question

Over an eight-second stretch with the test card on screen, I measured zero pixels of movement in either direction<br>
It took about 0.7 seconds to process and display each image

Zero pixels tells you how far the letters moved<br>
A blurry letter that sits still also scores zero

### 6.3. I unplugged HDMI and the signal was still there

Early on, two peaks really stood out on the graph

I figured they were both coming from HDMI<br>
Then I unplugged the cable and there they were

So I crossed them both off the list

Here's a different part of the spectrum where I unplugged the cable and plugged it back in

![Measurements with HDMI connected, disconnected and reconnected](/assets/remote_hdmi/hdmi-connection.png){:width="1650" height="1050" loading="lazy"}

The gray trace in the top plot is what I got with the cable unplugged

The broad humps are gone<br>
See those skinny spikes still sticking out?

I got fooled again when I changed the aspect ratio to 4:3

When I went back and checked, the computer had most likely been sending 2560×1440 at 120 Hz to the monitor both times

Put a 4:3 picture inside that and you get empty space down either side

I'd blamed the difference in the graphs on a change in resolution, so I scratched that explanation too

## 7. So, would I use it?

I've tried wireless HDMI now and honestly, the picture kind of sucks

I think I'll stick with the cable

My friend “borrowed” the HackRF Pro back, so it'll be a while before I can take this any further<br>
I'd like to give it another go when I get the chance

I had fun with it

Going in, I knew a little electromagnetics and a little of what they teach you in Signals and Systems<br>
Both of them kicked my ass on this one

![The YouTube channel page as it came through on my end](/assets/remote_hdmi/final_youtube.png){:width="1706" height="970" loading="lazy"}

# SP3CI14L THX

{% include specialthx.html %}
