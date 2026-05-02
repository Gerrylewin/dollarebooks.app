import { createServerClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"
import { generateText } from "ai"

export async function POST(request: Request) {
  const supabase = await createServerClient()
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 })
  }

  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await request.json()
  const { title, genre, description, word_count, tone, instructions } = body

  // Check if user has credits
  const { data: profile } = await supabase.from("profiles").select("credits").eq("id", user.id).single()

  if (!profile || profile.credits < 1) {
    return NextResponse.json(
      { error: "Insufficient credits. Please purchase credits to generate books." },
      { status: 402 },
    )
  }

  // Create AI generation record
  const { data: generation, error: genError } = await supabase
    .from("ai_generations")
    .insert({
      user_id: user.id,
      title,
      genre,
      description,
      word_count,
      tone,
      instructions,
      status: "processing",
      progress: 0,
    })
    .select()
    .single()

  if (genError) {
    return NextResponse.json({ error: genError.message }, { status: 500 })
  }

  // Deduct 1 credit
  await supabase.rpc("deduct_user_credits", {
    user_id: user.id,
    credits_to_deduct: 1,
  })

  // Generate book content with Groq
  try {
    const prompt = `You are a professional author. Write a complete ${genre} ebook with the following details:

Title: ${title}
Description: ${description}
Target Word Count: ${word_count} words
Tone: ${tone}
${instructions ? `Additional Instructions: ${instructions}` : ""}

Please write a complete, well-structured ebook with:
1. A compelling introduction
2. Well-organized chapters with clear headings
3. Engaging content that matches the genre and tone
4. A satisfying conclusion

Format the output as a complete manuscript ready for publication.`

    const { text } = await generateText({
      model: "groq/llama-3.3-70b-versatile",
      prompt,
      maxTokens: 8000, // Adjust based on word count
    })

    // Update generation with completed content
    await supabase
      .from("ai_generations")
      .update({
        generated_content: text,
        status: "completed",
        progress: 100,
        completed_at: new Date().toISOString(),
      })
      .eq("id", generation.id)

    // Create book record
    const { data: book, error: bookError } = await supabase
      .from("books")
      .insert({
        title,
        description,
        genre,
        author_id: user.id,
        is_ai_generated: true,
        word_count: text.split(/\s+/).length,
        pages: Math.ceil(text.split(/\s+/).length / 250), // ~250 words per page
        price: 1,
        published_at: new Date().toISOString(),
      })
      .select()
      .single()

    if (bookError) {
      return NextResponse.json({ error: bookError.message }, { status: 500 })
    }

    return NextResponse.json({
      generation,
      book,
      content: text,
    })
  } catch (error: any) {
    // Update generation status to failed
    await supabase
      .from("ai_generations")
      .update({
        status: "failed",
      })
      .eq("id", generation.id)

    return NextResponse.json({ error: error.message || "Failed to generate book" }, { status: 500 })
  }
}
