package com.chuksabadom.SpringAIDemo.controller;

import org.springframework.ai.anthropic.AnthropicChatModel;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/anthropic")
@CrossOrigin("*")
@ConditionalOnProperty(name = "features.anthropic-controller.enabled")
public class AnthropicController {

	private ChatClient chatClient;

	public AnthropicController(AnthropicChatModel chatModel){
		this.chatClient = ChatClient.create(chatModel);
	}

	@GetMapping("/{message}")
	public ResponseEntity<String> getAnswer(@PathVariable String message){

		String response = chatClient
				.prompt(message)
				.call()
				.content();

		return ResponseEntity.ok(response);
	}

}