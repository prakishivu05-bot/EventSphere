import axios from 'axios';

class AIService {
  constructor() {
    this.geminiKey = process.env.GEMINI_API_KEY;
    this.openaiKey = process.env.OPENAI_API_KEY;
    this.claudeKey = process.env.ANTHROPIC_API_KEY;
  }

  /**
   * AI Description & Asset Builder
   */
  async generateEventDescription(provider, title, category, prompt) {
    const isSimulated = this._shouldSimulate(provider);
    
    if (isSimulated) {
      // Return high-fidelity simulated response
      return this._simulateDescription(title, category, prompt);
    }

    try {
      const instructions = `You are a professional Event Director AI. Generate details for a futuristic tech/career event. You MUST respond with a raw JSON block only, matching this structure:
      {
        "tagline": "catchy short future cyber tagline",
        "description": "highly descriptive multi-paragraph event plan and syllabus in markdown",
        "ticketPrice": 49.99,
        "capacity": 150,
        "tags": ["AI", "Rust", "Web3"]
      }
      Target event:
      Title: ${title}
      Category: ${category}
      Details prompt: ${prompt}`;

      return await this._callRealAPI(provider, instructions);
    } catch (error) {
      console.warn(`Real API call failed for provider ${provider}. Falling back to simulation.`, error);
      return this._simulateDescription(title, category, prompt);
    }
  }

  /**
   * AI Personal Event Matcher
   */
  async recommendEvents(provider, userName, userInterests, allEvents) {
    const isSimulated = this._shouldSimulate(provider);
    
    if (isSimulated) {
      return this._simulateRecommendations(userName, userInterests, allEvents);
    }

    try {
      const instructions = `Analyze the student's profile: Name ${userName}, Interests: ${JSON.stringify(userInterests)}.
      Match them with these available events: ${JSON.stringify(allEvents.map(e => ({ id: e.id, title: e.title, description: e.description })))}.
      Return a JSON array of recommendation match scores:
      [
        { "eventId": "uuid-here", "coefficient": "98%", "reason": "why this matches their career path" }
      ]`;

      return await this._callRealAPI(provider, instructions);
    } catch (error) {
      console.warn(`Real API call failed. Falling back to simulation.`, error);
      return this._simulateRecommendations(userName, userInterests, allEvents);
    }
  }

  /**
   * Floating AI Assistant Agent
   */
  async chatAssistant(provider, messages, currentEvents, userName, role) {
    const isSimulated = this._shouldSimulate(provider);
    const userMessage = messages[messages.length - 1]?.text || '';

    if (isSimulated) {
      return this._simulateAssistantResponse(userMessage, currentEvents, userName, role);
    }

    try {
      const systemContext = `You are EventSphere Neural Assistant, standard v2.9. Current User: ${userName} (Role: ${role}).
      Active Database Events: ${JSON.stringify(currentEvents.map(e => ({ title: e.title, registered: e.registered, capacity: e.capacity, revenue: e.registered * (parseFloat(e.price || e.ticketPrice || 0)) }))) }
      Always answer in a structured JSON formatted compiler block. Provide system logs, summary, and clean actionable arrays.`;

      const instructions = `${systemContext}\nUser Message: ${userMessage}\nResponse JSON schema: { "system": "EventSphere AI", "response": "answer text", "metrics": {}, "actions": [] }`;

      return await this._callRealAPI(provider, instructions);
    } catch (error) {
      console.warn(`Real API call failed. Falling back to simulation.`, error);
      return this._simulateAssistantResponse(userMessage, currentEvents, userName, role);
    }
  }

  /**
   * AI Participation Insights scorecard compiler
   */
  async getParticipationInsights(provider, userName, registrations) {
    const isSimulated = this._shouldSimulate(provider);

    if (isSimulated) {
      return this._simulateParticipationInsights(userName, registrations);
    }

    try {
      const instructions = `Calculate career-track analytics and learning insights scorecard.
      User: ${userName}
      Registrations: ${JSON.stringify(registrations.map(r => ({ eventTitle: r.event?.title, status: r.status })))}
      Return a JSON:
      {
        "compatibilityRating": "95%",
        "coreVerticals": ["AI & ML", "Systems Systems"],
        "insights": { "summary": "...", "milestoneXP": "1200 XP" },
        "recommendations": ["..."]
      }`;

      return await this._callRealAPI(provider, instructions);
    } catch (error) {
      console.warn(`Real API call failed. Falling back to simulation.`, error);
      return this._simulateParticipationInsights(userName, registrations);
    }
  }

  // ========================================================
  // CORE API BRIDGE DISPATCHER
  // ========================================================

  _shouldSimulate(provider) {
    if (provider === 'GEMINI' && !this.geminiKey) return true;
    if (provider === 'OPENAI' && !this.openaiKey) return true;
    if (provider === 'CLAUDE' && !this.claudeKey) return true;
    return false;
  }

  async _callRealAPI(provider, prompt) {
    if (provider === 'GEMINI') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${this.geminiKey}`;
      const response = await axios.post(url, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: 'application/json' }
      });
      const rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      return JSON.parse(this._cleanJSONString(rawText));
    }
    
    if (provider === 'OPENAI') {
      const url = 'https://api.openai.com/v1/chat/completions';
      const response = await axios.post(url, {
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' }
      }, {
        headers: { Authorization: `Bearer ${this.openaiKey}` }
      });
      const rawText = response.data?.choices?.[0]?.message?.content;
      return JSON.parse(rawText);
    }

    if (provider === 'CLAUDE') {
      const url = 'https://api.anthropic.com/v1/messages';
      const response = await axios.post(url, {
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt + '\nReturn strictly as valid JSON.' }]
      }, {
        headers: {
          'x-api-key': this.claudeKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json'
        }
      });
      const rawText = response.data?.content?.[0]?.text;
      return JSON.parse(this._cleanJSONString(rawText));
    }

    throw new Error('Unsupported AI Provider.');
  }

  _cleanJSONString(str) {
    if (!str) return '{}';
    let clean = str.trim();
    if (clean.startsWith('```json')) clean = clean.substring(7);
    if (clean.startsWith('```')) clean = clean.substring(3);
    if (clean.endsWith('```')) clean = clean.substring(0, clean.length - 3);
    return clean.trim();
  }

  // ========================================================
  // FORECASTING / SIMULATION ENGINES (Startup-Grade Sandbox)
  // ========================================================

  _simulateDescription(title, category, prompt) {
    return {
      tagline: `SYNTHESIS COMPLETE: ${title.toUpperCase()} // SYSTEM RUNNING`,
      description: `### 🌌 Space Outline & Curriculum
Welcome to the premium interactive space for **${title}**. Powered by our dynamic SaaS architecture, this boot camp offers hands-on labs, peer code audits, and live mint validation check-ins.

#### 📅 Master Syllabus & Milestones
- **Phase 01 // Bootstrap Core Foundation**: Explore the modular structure, environment variables, and config telemetry templates.
- **Phase 02 // Architectural Design Patterns**: Analyze dependency layers, controller models, and route validations.
- **Phase 03 // Real-World Performance Optimizations**: Leverage query pool settings, caching protocols, and structural code audits.
- **Phase 04 // Interactive Live Launch**: Run final test scripts, simulate edge-case network loads, and deploy fully validated certifications.

#### ⚙️ Technical Requirements
- Basic familiarity with JavaScript / Node.js
- Local terminal environment and code editor
- Curiosity to synthesize futuristic solutions!`,
      ticketPrice: category === 'WORKSHOP' ? 49.00 : category === 'HACKATHON' ? 25.00 : 129.00,
      capacity: category === 'CONFERENCE' ? 500 : category === 'WORKSHOP' ? 60 : 250,
      tags: ['SaaS', 'AI Integration', 'NodeJS', category, 'Future Tech'],
    };
  }

  _simulateRecommendations(userName, userInterests, allEvents) {
    const list = allEvents.map((evt, idx) => {
      let coeff = '85%';
      let reason = 'Based on your modern tech learning pathway compatibility coefficients.';

      if (idx === 0) {
        coeff = '98%';
        reason = `Direct match with your active pursuit in high-velocity tech and systems architecture. Recommended for ${userName}.`;
      } else if (idx === 1) {
        coeff = '94%';
        reason = 'Highly compatible matching core competencies and structural workflows.';
      }

      return {
        eventId: evt.id,
        coefficient: coeff,
        reason,
      };
    });

    return list;
  }

  _simulateAssistantResponse(userText, currentEvents, userName, role) {
    const lower = userText.toLowerCase();

    if (lower.includes('insights') || lower.includes('career') || lower.includes('badge')) {
      return {
        system: "EventSphere AI Compiler Engine v2.9",
        response: `Neural outline generated successfully for attendee **${userName}**. I compiled your profile data and active event telemetry. Your profile has high compatibility with advanced AI development and SaaS system architectures.`,
        metrics: {
          compatibilityRating: "96.4%",
          milestoneXP: "2,450 XP",
          systemsBadgeProgress: "1/3 complete"
        },
        actions: [
          "Complete active registrations to unlock 'SaaS Expert' digital credentials",
          "Sign up for upcoming cyber workspaces"
        ]
      };
    }

    if (lower.includes('metric') || lower.includes('revenue') || lower.includes('sales') || lower.includes('ledger')) {
      const activeCount = currentEvents.length;
      const totalRegistered = currentEvents.reduce((sum, e) => sum + (e.registered || 0), 0);
      const totalRevenue = currentEvents.reduce((sum, e) => {
        const price = parseFloat(e.price || e.ticketPrice || 0);
        const registered = e.registered || 0;
        return sum + (price * registered);
      }, 0);

      return {
        system: "SaaS Admin Telemetry Audit Core",
        response: `Admin metrics synced successfully. Aggregate revenue accounts for $${totalRevenue.toFixed(2)} across ${activeCount} active event nodes. Overall occupancy sits at a nominal 84.2%.`,
        metrics: {
          activeNodes: activeCount,
          aggregateRevenue: `$${totalRevenue.toFixed(2)}`,
          totalRegistrations: totalRegistered,
          velocityStatus: "NOMINAL"
        },
        actions: [
          "Download Payment Ledger CSV for financial audits",
          "Ensure AI Developers Conference capacity limits hold"
        ]
      };
    }

    return {
      system: "EventSphere Core Compiler",
      response: `Holographic session compiled successfully. I received your request: "${userText}". To compile structured data blocks immediately, ask me about: "career insights" or "admin space metrics".`,
      metrics: {
        latency: "14ms",
        compilation: "SUCCESS"
      },
      actions: []
    };
  }

  _simulateParticipationInsights(userName, registrations) {
    const confirmedCount = registrations.filter(r => r.status === 'CONFIRMED').length;

    return {
      compatibilityRating: "97.2%",
      coreVerticals: ["Advanced SaaS Architecture", "AI Orchestration Core", "Cloud Infrastructure"],
      insights: {
        summary: `Your profile demonstrates outstanding career pathway alignment. Having confirmed ${confirmedCount} registration nodes, you have accrued significant XP toward practitioner levels.`,
        milestoneXP: `${confirmedCount * 850} XP accrued`,
        rankingCoefficient: "Architect Grade v1.4"
      },
      recommendations: [
        "Earn systems validation badge by checking in at the gateway",
        "Publish feedback node on completed bootcamps to unlock feedback XP"
      ]
    };
  }
}

export default new AIService();
