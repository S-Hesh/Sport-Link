package com.sportlink.backend.config;

import com.sportlink.backend.model.*;
import com.sportlink.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
@Profile("dev")
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PostRepository postRepository;
    private final ExperienceRepository experienceRepository;
    private final AchievementRepository achievementRepository;
    private final ConnectionRepository connectionRepository;
    private final PathwayRepository pathwayRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) {
        if (userRepository.count() > 0) return;

        // ── USER 1 — Kasun Rajapaksa ─────────────────────────────────────────────

        User kasun = userRepository.save(User.builder()
                .fullName("Kasun Rajapaksa")
                .email("kasun.rajapaksa@sportlink.lk")
                .passwordHash(passwordEncoder.encode("Password@123"))
                .sport("Rugby")
                .userType("ATHLETE")
                .bio("Rugby sevens specialist representing Sri Lanka at international level. " +
                     "Passionate about developing grassroots rugby across the island.")
                .location("Colombo 07, Sri Lanka")
                .build());

        experienceRepository.save(Experience.builder()
                .user(kasun)
                .title("Winger")
                .organisation("Havelocks Sports Club")
                .sport("Rugby")
                .location("Colombo, Sri Lanka")
                .description("Played in Dialog Rugby League and Clifford Cup. " +
                             "Top try scorer in the 2021–22 season.")
                .startDate(LocalDate.of(2019, 8, 1))
                .endDate(LocalDate.of(2022, 7, 31))
                .currentlyWorking(false)
                .build());

        experienceRepository.save(Experience.builder()
                .user(kasun)
                .title("Winger / Utility Back")
                .organisation("Kandy Hosts Rugby Club")
                .sport("Rugby")
                .location("Kandy, Sri Lanka")
                .description("Representing Kandy in the Dialog Rugby League. " +
                             "Part of the squad that won the Clifford Cup 2023.")
                .startDate(LocalDate.of(2022, 8, 1))
                .currentlyWorking(true)
                .build());

        experienceRepository.save(Experience.builder()
                .user(kasun)
                .title("National Sevens Representative")
                .organisation("Sri Lanka Rugby")
                .sport("Rugby")
                .location("Colombo, Sri Lanka")
                .description("Selected for the Sri Lanka national sevens squad. " +
                             "Competed in Asia Rugby Sevens Series and Commonwealth Games qualifiers.")
                .startDate(LocalDate.of(2021, 1, 1))
                .currentlyWorking(true)
                .build());

        achievementRepository.save(Achievement.builder()
                .user(kasun)
                .title("Asia Rugby Sevens Series — Gold Medal")
                .sport("Rugby")
                .issuer("Asia Rugby")
                .date(LocalDate.of(2023, 10, 14))
                .category("AWARD")
                .description("Part of the Sri Lanka sevens squad that won the Asia Rugby " +
                             "Sevens Series leg held in Colombo.")
                .build());

        achievementRepository.save(Achievement.builder()
                .user(kasun)
                .title("Clifford Cup Champion")
                .sport("Rugby")
                .issuer("Sri Lanka Rugby")
                .date(LocalDate.of(2023, 5, 20))
                .category("AWARD")
                .description("Won the Clifford Cup with Kandy Hosts Rugby Club — " +
                             "the premier knockout cup competition in Sri Lankan club rugby.")
                .build());

        achievementRepository.save(Achievement.builder()
                .user(kasun)
                .title("Dialog Rugby League Top Try Scorer")
                .sport("Rugby")
                .issuer("Sri Lanka Rugby")
                .date(LocalDate.of(2022, 4, 30))
                .category("RECORD")
                .description("Finished the 2021–22 Dialog Rugby League season as the top try scorer.")
                .build());

        postRepository.save(Post.builder()
                .author(kasun)
                .content("Big win for the squad last weekend at Nittawela. " +
                         "The support from the Kandy crowd is always something else. " +
                         "Grateful to be part of this team. Onward to the league title! 🏉")
                .build());

        postRepository.save(Post.builder()
                .author(kasun)
                .content("Representing the Lion flag at the Asia Rugby Sevens always gives me goosebumps. " +
                         "Proud of the team's performance this series. " +
                         "Sri Lanka Rugby is growing fast and the hunger in this squad is real.")
                .build());

        postRepository.save(Post.builder()
                .author(kasun)
                .content("Early morning conditioning session at Reid Avenue. " +
                         "No shortcuts on the road to national colours. " +
                         "If you're a young rugby player in Colombo looking for training tips, feel free to DM.")
                .build());

        // ── USER 2 — Nimasha Jayawardena ─────────────────────────────────────────

        User nimasha = userRepository.save(User.builder()
                .fullName("Nimasha Jayawardena")
                .email("nimasha.jayawardena@sportlink.lk")
                .passwordHash(passwordEncoder.encode("Password@123"))
                .sport("Athletics")
                .userType("COACH")
                .bio("Former national 200m record holder. Now coaching the next generation of Sri Lankan sprinters. " +
                     "Head coach at the SAF Games 2023 sprint contingent.")
                .location("Kandy, Sri Lanka")
                .build());

        experienceRepository.save(Experience.builder()
                .user(nimasha)
                .title("National 200m Sprinter")
                .organisation("Sri Lanka Athletics")
                .sport("Athletics")
                .location("Colombo, Sri Lanka")
                .description("Competed in the 200m and 4x100m relay at the South Asian Games, " +
                             "Indian Ocean Island Games, and national championships. " +
                             "Set the national record for the women's 200m in 2017.")
                .startDate(LocalDate.of(2013, 3, 1))
                .endDate(LocalDate.of(2020, 12, 31))
                .currentlyWorking(false)
                .build());

        experienceRepository.save(Experience.builder()
                .user(nimasha)
                .title("Sprint Coach")
                .organisation("Dharmaraja College")
                .sport("Athletics")
                .location("Kandy, Sri Lanka")
                .description("Coaching the school athletics squad with a focus on sprint events. " +
                             "Multiple athletes advanced to national school championships under this programme.")
                .startDate(LocalDate.of(2021, 2, 1))
                .endDate(LocalDate.of(2022, 11, 30))
                .currentlyWorking(false)
                .build());

        experienceRepository.save(Experience.builder()
                .user(nimasha)
                .title("Head Sprint Coach")
                .organisation("Sri Lanka Athletics Federation")
                .sport("Athletics")
                .location("Colombo, Sri Lanka")
                .description("Selected as head coach for the women's sprint contingent at the " +
                             "South Asian Federation Games 2023. Responsible for 200m, 100m, and relay squads.")
                .startDate(LocalDate.of(2023, 1, 1))
                .currentlyWorking(true)
                .build());

        achievementRepository.save(Achievement.builder()
                .user(nimasha)
                .title("National Women's 200m Record")
                .sport("Athletics")
                .issuer("Sri Lanka Athletics")
                .date(LocalDate.of(2017, 9, 3))
                .category("RECORD")
                .description("Set the Sri Lanka national record in the women's 200m at the " +
                             "national championships in Diyagama.")
                .build());

        achievementRepository.save(Achievement.builder()
                .user(nimasha)
                .title("South Asian Games — Silver Medal (4x100m Relay)")
                .sport("Athletics")
                .issuer("South Asian Olympic Council")
                .date(LocalDate.of(2016, 2, 12))
                .category("AWARD")
                .description("Won silver in the women's 4x100m relay at the 2016 South Asian Games in Guwahati.")
                .build());

        achievementRepository.save(Achievement.builder()
                .user(nimasha)
                .title("SAF Games 2023 — Head Coach Appointment")
                .sport("Athletics")
                .issuer("Sri Lanka Olympic Committee")
                .date(LocalDate.of(2023, 1, 15))
                .category("SELECTION")
                .description("Appointed head sprint coach for the Sri Lanka athletics team " +
                             "at the South Asian Federation Games 2023.")
                .build());

        postRepository.save(Post.builder()
                .author(nimasha)
                .content("Proud of my girls at the national schools athletics meet in Diyagama this week. " +
                         "Three of our athletes qualified for the finals in the 100m and 200m. " +
                         "This is what it's all about — passing on the baton. 🏃‍♀️")
                .build());

        postRepository.save(Post.builder()
                .author(nimasha)
                .content("Coaches — stop treating the warm-up as an afterthought. " +
                         "In a sprint event, how you prepare your athletes in the 20 minutes before the gun " +
                         "is as important as the training block. Full activation, mental focus, race-specific drills. " +
                         "Make it count.")
                .build());

        postRepository.save(Post.builder()
                .author(nimasha)
                .content("Sri Lanka has the raw talent. What we need to invest in is the coaching infrastructure — " +
                         "certified coaches at school level, proper biomechanics analysis, and athlete nutrition programmes. " +
                         "If you're working on initiatives in this space I'd love to connect.")
                .build());

        // ── CONNECTION ───────────────────────────────────────────────────────────

        connectionRepository.save(Connection.builder()
                .requester(kasun)
                .addressee(nimasha)
                .status("ACCEPTED")
                .build());

        // ── PATHWAY OPPORTUNITIES ────────────────────────────────────────────────

        pathwayRepository.save(PathwayOpportunity.builder()
                .title("Rugby Sevens Academy — Open Trials 2024")
                .description("Kandy Hosts Rugby Club is holding open trials for the under-23 sevens academy squad. " +
                             "We are looking for pace, agility, and hunger. No club affiliation required. " +
                             "Trials held at Nittawela Stadium, Kandy. Contact the club for registration.")
                .sport("Rugby")
                .location("Kandy, Sri Lanka")
                .deadline(LocalDate.of(2024, 8, 31))
                .postedBy(kasun)
                .build());

        pathwayRepository.save(PathwayOpportunity.builder()
                .title("Women's Sprint Development Camp — Applications Open")
                .description("The Sri Lanka Athletics Federation is accepting applications for the " +
                             "women's sprint development camp (100m / 200m) to be held in Colombo. " +
                             "Open to athletes aged 16–24 with sub-13s (100m) or sub-27s (200m) performances. " +
                             "Full board accommodation provided.")
                .sport("Athletics")
                .location("Colombo, Sri Lanka")
                .deadline(LocalDate.of(2024, 7, 15))
                .postedBy(nimasha)
                .build());

        System.out.println("=== SportLink dev seed complete: 2 users, 6 experiences, " +
                           "6 achievements, 6 posts, 1 connection, 2 pathways ===");
    }
}
