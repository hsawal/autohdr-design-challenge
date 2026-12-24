# AutoHDR UI/UX bounty walkthrough

Matt Giacchetti · 13:31 · Full narration from the bounty video. Timestamps refer to the video on the bounty page.

For today’s submission instructions, see [the brief](BRIEF.md). The old form visible in the recording has changed.

## 00:00 · Why the interface matters

Okay, so at AutoHDR, we’ve gone from just being a photo editor to now having four different types of tools that people can use. And as the product has become more capable and more complex, the need for intuitive UI is more important than ever. So let me explain these four different asset types.

## 00:17 · Photo models

So number one, you have photo models. Our core product has always been offering a photo editing model where you can upload single brackets or, you know, multiple HDR brackets. That’s high dynamic range. That means a dark, middle and bright bracket that we merge into one and apply a stylistic change. Now, recently we’ve been working with the best photographers in the world to train a custom model on their portfolio, which has made some crazy results like these ones.

And there’s a lot of different custom photo models that people can use. And those creators are monetizing their models. So a huge goal is showing what kind of output and what style these produce when we now have so many. And over time, anyone’s going to be able to train one and publish one and monetize one. So it’s got to scale to showing off tons of these different categories, styles, tags.

You know, that’s going to be up to you.

## 01:05 · Photo presets

Now, we also have photo presets. This is not meant for these raw, unedited photos that come out of a camera or a phone. These are meant for already edited photos to do these transformations like virtual staging, grass greening, different styles of twilights. But what happens now when we have 20 different styles of twilights, and other people are stringing together different models and prompts and making their own twilight and publishing it, and we have a million different ones on the platform?

How are people going to find what they want, search for what they want, know what kind of twilight model or preset works on the best input? We’ve got to make it intuitive.

## 01:37 · Landing on a tool from social media

Now, a lot of our affiliates and creators are going to go and post and say, “Hey, go use my model or my preset.” And they’re going to link to it. And we need an intuitive page, whether someone’s on desktop or mobile, where someone can see the before and after, see what they’re going to get and know what kind of photo to upload to be successful using that preset.

## 01:55 · The Spotlight example

Look at the Spotlight preset, for example. Now, this is super specific. This has got to be a luxury room where there’s a window that could realistically be casting light onto a couch, and it’s got to be high-end. And I have this crazy input description of what kind of photo should be here. But in our current UI, it’s a big old blob of text.

It’s not that intuitive. And if you were to upload a photo of an empty room with no window, it would go terribly. So we’re going to be running ads like crazy to these different kinds of creative assets like the Spotlight one. And it needs to be super intuitive when you click an ad and see a mobile UI like this.

It’s going to be super clear what kind of result you’re getting and what to upload to get that successful result. Now, this also needs to be true for the next categories.

## 02:40 · Video templates

Now, the next one is our video templates. This is what you can use to turn your full photo shoot of edited photos into a video tour. Now, this is our brand-new product. I’m super excited about it. And we need to show off to the user what kind of style of video this template produces. The same template produces the same style every time.

Same song, same cuts, same style of edit every time. And different ones are meant for different kinds of homes. There’s some that are meant for luxury homes, basic homes. There’s templates that work on totally vacant houses like this that do virtual staging on it. And we’ve got to make it super intuitive to the user what kind of house the template works on, and also if they have enough photos to accurately use the template.

We know which templates take what type of photos, and we want them to get a super clear example because we’re going to have so many options. They’re such high quality. There’s a template out there for everyone. And the only constraint is going to come down to if it’s intuitive for the user to understand what kind of style they’re getting before they generate it and to find the style that they want in the easiest way. Now I like UI simple, aesthetic and visual.

I want to be able to visually see it. And I think a lot of creative people are the same way. They want to see it visually.

## 03:49 · Video presets and mixed inputs

And the last one, and this is probably the most complex and is going to require the most attention to detail, is video presets. Now, over time, we are going to be building the largest creator marketplace in the world. And these won’t just be videos coming out of these presets.

This will be any creative preset. We are building this tool where you can string together models in a super complex workflow, and it’s going to have multiple different input types. You can make a saved workflow that could take in text or a video or an image or a Boolean or a number or audio or any permutation or combination of any of those, and go through a complex workflow that’s calling LLMs and re-prompting and stringing together different models.

## 04:28 · A house photo and an address

For example, this workflow that our creative engineer David Eby, who’s one of the best video editors in our industry, made. And it takes in a photo of a house and the address of the house, and it does research to figure out what is the axis of the sun with that house. And then it adds the sun and animates it on that axis to create an accurate sunset video.

Now, this is something super niche that only someone like him would know to make, but it’s super helpful. And once we start marketing that, that’s going to go viral in our niche and be super widely used. And we have a Final Cut Pro plugin it’s going to be usable from. So it’s going to go ballistic on social media. But right now we don’t even have the right UI to be able to take in text and an image.

You know, picture as well, maybe there’s a workflow that takes in an empty room and text that is a link to some furniture catalog. And we have a dynamic workflow that stages the room with that furniture. Our creative engineers are building like crazy. Basically, you just need to build a dynamic UI that shows an example of the input and output assets when they made their workflow, and shows the user what kind of output they’re getting.

And also shows clearly to the user what they need to upload in order to get the desired result. And it’s got to be super intuitive. Like, here’s what it’s going to look like from a mobile UI perspective when you click one of these pages from an ad or a social media ManyChat link. And you’ve got to know exactly what to input and know exactly what you’re getting out.

It’s got to be intuitive on mobile and on desktop. It’s got to be seamless, slick, and basically your job is to make it so even a super novice user can understand how to make use of a super complex tool. So anyway, this is something that I’ve been looking to implement. I’ve done a basic implementation, and it’s on the UI that you’re going to download.

## 06:18 · Scaling the marketplace

You’ll have something already there. Now, I personally don’t think it’s bad for the video templates for what we have so far, or the photo models for what we have so far. But it needs to scale so that when people are looking at our Model Marketplace, we can keep adding assets, we can categorize them, and we can make it intuitive. And as our assets take in way larger amounts of inputs and have more complex examples, it’s going to scale to that.

Now, you can be critical, and you can go and redesign this Model Marketplace page as much as you want or as little as you want. You can make changes to the page and, you know, change the way that the categories look. Make it so it’s tags instead of categories. Really redesign anything here in the part that’s showing the photo models, presets, and the video templates and video presets.

You can have creative freedom to show me your idea. Show me what you would come up with. Show me how you’d optimize it. Feel free to leave it mostly the same and make small tweaks or overhaul it if you think yours is way better. Now, don’t reinvent the wheel for no reason to show off, but I’m just looking for the most optimal UI.

## 07:20 · Why photographers share

Okay, now the next thing is the Live Feed. Again, creatives, you know, our customers are creatives. And at the end of the day, they do things more for recognition than for money. They’re competitive, and they love going to a photo shoot and creating an awesome photo that gives them goosebumps. And they want to share it and post it and get a ton of likes and comments.

You know, that’s what brings them joy. And you get in flow state bringing your creative vision to life, and you love posting and sharing what you’ve created and getting the notoriety. And then also you love seeing what other people are creating and seeing the cool new things that are coming out. And then you also want to be able to try out those techniques for yourself.

## 07:57 · A single result or the whole listing

So here’s how the Live Feed is going to work. When somebody is looking at their edited listing, they’re going to be able to share the entire listing to their feed. Or they can just share a single photo. A single photo could be an output from one of our photo models or our photo presets, or they could share just a single video.

And the video could be an output from one of our video presets or our video templates. So in the Live Feed, I’m picturing something like you can go and you can scroll the listings or just single photo outputs or video outputs. And as you’re scrolling through, you’re just getting dopamine from this beautiful flow and checking out like, what are the best photos?

What are the best videos? What are these cool things people have done? And then being able to rate them or like them. You know, that’s up to you. And then you could filter by the highest rated today, this week, this month, all time. Right?

## 08:43 · Discovery and Recreate

And so the goal here is a few things. Number one, make an almost addictive feed that people love coming back to and checking out and sharing their work to, so that whether you’re a new user scrolling and you want to check out what the platform’s capable of and you’re seeing these examples, or you’re a returning user who wants to see and check out what people are doing, it’s the place for that. Or if you’re trying to get inspiration or you’re just checking out the platform for the first time and you want to see what different models do, what different models could achieve the look you’re looking for, get inspired to, you know, spice up one of your videos and make it even better, you could be scrolling through. So you should be able to see one of these models or presets or templates.

And if you see an output you love, there needs to be a button to click “Recreate,” which then takes you to that page we were talking about earlier where you go to actually use the tool.

## 09:31 · Recognition for photographers and tool creators

And then the next thing I want to see is a place where people over time can get recognition. Creatives love recognition, right? They should be, you know, coming back to this platform and using it for life, which means they should be able to accumulate some sort of badges or be like the best AutoHDR photographer of all time, the top rated this month, have the top-rated photo of the month, top-rated photo of all time.

Maybe it’s they have the most top-rated monthly photos. Anyway, it should feel like a video game. It should be fun to play. And this should be the platform and the network where creatives go to get recognition for their creative work over time. Whether it’s their photo that they edited with someone else’s model and it’s their photo or their photo shoot, their video, they should be able to get recognition for that. But also the creative individuals who are publishing and training their own model, making their own presets, making their own video templates, they should also be able to get recognition.

Now, that’s a big old brain dump, but if you’re a great UI/UX designer, you should know how to make a feed that people love to come back to every night where they’re going, “I want to create and outcompete other people. I want to share it to the feed. I want to see what other people are doing, and I want to become the best.”

And, you know, people should get competitive, and you should be able to create that. And the last thing is it should be sexy. It should be aesthetic. It should be easy to use. Not a lot of text, minimal. It should be beautiful. Creatives and photographers and videographers love beauty.

## 10:53 · Filters, ratings and the leaderboard

So the main requirements are you need to be able to come in, scroll the feed. It should be beautiful. You should be able to see all the different types of tools that we offer through it and filter by them. There should be different filters for ratings. You should be able to click a button that allows you to recreate the model or the video preset or whatever was used, and it should take you to the tool of that page.

And then lastly, there should be some sort of leaderboard or rating system for the best creatives, whether it’s a generation that they’re being rated based off of or the actual models and presets that they’re making over time.

## 11:29 · What can wait

And, you know, long term we’ll have landing pages for each creative where they can have portfolios of their best work and show all their models that they’re selling, and they’ll have basically storefronts of their creative assets. But that’ll be for later. Hopefully you’ll be joining us full-time and get to build that.

## 11:44 · How to use the starter

So anyway, I’ve created basically a fork of our current design. None of the buttons work except you can go to the Model Marketplace, you can check it out, and you can manipulate it. And then you can also go to the Live Feed. The Live Feed has a very basic implementation. And what you’re going to see for all of these is not working code. You’re going to see skeleton design and a bunch of photo models, presets, video presets, and video templates that have a bunch of inputs, like of their required inputs, and the title of the tool and then the corresponding output.

There’s a bunch of examples of those, titles, descriptions, input requirements, input assets and the output. So you can go and just manipulate it like it’s the actual website.

## 12:29 · What Matt will try

So go give it to your AI agent, manipulate it, redesign it however you want. And when you’re done, just redeploy it to a site. That’s where you’re gonna be submitting. And I’m just gonna check out your site, and I’m gonna use it. So make it so I can go and navigate as though it’s an actual working website.

There will be the demo inputs and outputs on there, and I should be able to clearly understand what I’m getting when I use this tool and what I need to upload. And it should be aesthetically pleasing. And then same thing for the feed. I should be able to go in. It should be simple, aesthetically pleasing.

I should be able to recreate what I’m seeing, and I should be able to see the leaderboard and go compete.

## 13:02 · The role

That’s what I want to see you build. And I would be so excited if you nail this and we can work together full-time to get this live in production on day one when you join. We’re going to be growing like crazy this year. I would love to have a killer as a part of my team who I can give ownership of the UI. I’ve had to design every part of it, and now I’m getting too busy. I need to focus on growing the business, and I want a killer in this office who can take full ownership as we quadruple this year. So I’m excited to see your work.

Let’s do it.
