package com.manavault;

import com.manavault.repository.CardRepository;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest(properties = "spring.autoconfigure.exclude=org.springframework.boot.jdbc.autoconfigure.DataSourceAutoConfiguration")
class ManavaultApplicationTests {

	@MockitoBean
	private CardRepository cardRepository;

	@Test
	void contextLoads() {
	}

}
