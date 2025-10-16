package com.chuksabadom.SpringAIDemo.controller.ollama;


import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.ollama.OllamaChatModel;
import org.springframework.ai.ollama.api.OllamaOptions;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/ollama")
@CrossOrigin("*")
public class OllamaController {

	private final ChatClient chatClient;
	
	public OllamaController(OllamaChatModel ollamaChatModel) {
		this.chatClient = ChatClient.create(ollamaChatModel);
	}
	
	private String callModel(String model, String message) {
		OllamaOptions options;
		if (model != null && model.toLowerCase().startsWith("qwen")) {
			options = OllamaOptions.builder()
					.model(model)
					.keepAlive("5m")
					.build();
		} else {
			options = OllamaOptions.builder()
					.model(model)
					.numPredict(256)
					.numCtx(2048)
					.keepAlive("5m")
					.build();
		}

		return chatClient
				.prompt()
				//.options(OllamaOptions.builder().model(model).build())
                // .options(OllamaOptions.builder()
                //         .model(model)
                //         .numPredict(256) // limit generated tokens
                //         .numCtx(2048)    // reduce context window
                //         .keepAlive("5m") // keep model loaded
                //         .build())
				.options(options)
				.user(message)
				.call()
				.content();
	}

	@GetMapping("/{message}")
	public ResponseEntity<String> getAnswer(
			@PathVariable String message,
			@RequestParam(required = false, defaultValue = "deepseek-coder-v2:16b") String model) {
		return ResponseEntity.ok(callModel(model, message));
	}

	@GetMapping("/deepseek/{message}")
	public ResponseEntity<String> deepseek(@PathVariable String message,
			@RequestParam(required = false, defaultValue = "deepseek-coder-v2:16b") String model) {
		return ResponseEntity.ok(callModel(model, message));
	}

	@GetMapping("/llama/{message}")
	public ResponseEntity<String> llama(@PathVariable String message,
			@RequestParam(required = false, defaultValue = "llama3:8b") String model) {
		return ResponseEntity.ok(callModel(model, message));
	}
}
