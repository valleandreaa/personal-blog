import ArticlePlot from "../components/ArticlePlot";
import CodeSnippet from "../components/CodeSnippet";

const controlRiskCode = `import numpy as np

def estimate_control_risk(
    historical_deaths,
    historical_n,
    concurrent_deaths,
    concurrent_n,
    target_distribution,
    borrowing_weights,
):
    alpha = 1 + concurrent_deaths + borrowing_weights * historical_deaths
    beta = 1 + concurrent_n - concurrent_deaths + borrowing_weights * (historical_n - historical_deaths)

    posterior_mean = alpha / (alpha + beta)
    posterior_variance = posterior_mean * (1 - posterior_mean) / (alpha + beta + 1)

    # Standardize to the contemporary population
    mean = posterior_mean @ target_distribution
    variance = posterior_variance @ target_distribution**2
    return mean, variance`;

const borrowingCode = `concurrent_only = np.array([0, 0, 0, 0])
full_borrowing = np.array([1, 1, 1, 1])
partial_borrowing = np.array([0.5, 0.5, 0.5, 0.5])
selective_borrowing = np.array([1, 1, 1, 0])

# Younger/mild, younger/severe, older/mild, older/severe
target_distribution = np.array([0.10, 0.40, 0.40, 0.10])`;

function CausalGraph() {
  return (
    <figure className="causal-graph" aria-labelledby="causal-graph-title">
      <div className="plot-heading">
        <h3 id="causal-graph-title">A view of the trial</h3>
        <p>
          Baseline variables precede randomization. The recruitment environment may change their
          distribution or relationship without necessarily changing the mortality mechanism.
        </p>
      </div>
      <div className="dag-scroll">
        <svg viewBox="0 0 720 330" role="img" aria-label="Directed acyclic graph connecting recruitment environment, age, severity, treatment and mortality">
          <defs>
            <marker id="dag-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" />
            </marker>
          </defs>
          <g className="dag-edges">
            <path d="M 164 83 C 220 65, 245 65, 292 83" />
            <path d="M 164 102 C 238 165, 344 194, 506 215" />
            <path d="M 420 102 C 470 126, 505 159, 535 199" />
            <path d="M 420 257 C 462 252, 493 242, 519 228" />
            <path className="dag-selection-edge" d="M 116 188 C 114 157, 114 136, 116 113" />
            <path className="dag-selection-edge" d="M 154 207 C 211 165, 247 128, 307 105" />
          </g>
          <g className="dag-node dag-environment">
            <rect x="40" y="190" width="145" height="58" rx="29" />
            <text x="112.5" y="214" textAnchor="middle">Recruitment</text>
            <text x="112.5" y="231" textAnchor="middle">environment</text>
          </g>
          <g className="dag-node">
            <rect x="60" y="55" width="110" height="58" rx="29" />
            <text x="115" y="90" textAnchor="middle">Age (X)</text>
          </g>
          <g className="dag-node">
            <rect x="290" y="55" width="140" height="58" rx="29" />
            <text x="360" y="81" textAnchor="middle">Disease</text>
            <text x="360" y="98" textAnchor="middle">severity (Z)</text>
          </g>
          <g className="dag-node dag-treatment">
            <rect x="285" y="230" width="145" height="58" rx="29" />
            <text x="357.5" y="265" textAnchor="middle">Treatment (A)</text>
          </g>
          <g className="dag-node dag-outcome">
            <rect x="515" y="190" width="155" height="58" rx="29" />
            <text x="592.5" y="214" textAnchor="middle">28-day</text>
            <text x="592.5" y="231" textAnchor="middle">mortality (Y)</text>
          </g>
        </svg>
      </div>
      <div className="dag-legend" aria-label="Graph legend">
        <span><i className="dag-key-solid" /> Clinical relationship</span>
        <span><i className="dag-key-dashed" /> Mechanism that may differ by period</span>
      </div>
      <figcaption>
        Figure 1. Simplified causal graph. Dashed arrows mark changes in population composition.
      </figcaption>
    </figure>
  );
}

export default function PlatformTrialControlsArticle() {
  return (
    <div className="article-body">
      <p className="lead">
        Can we improve statistical efficiency by transferring stable clinical relationships rather
        than entire patient populations?
      </p>

      <h2>1. Rethinking historical borrowing</h2>
      <p>
        One advantage of platform trials is the ability to evaluate several experimental treatments
        within a common trial infrastructure. When a new treatment enters an ongoing trial,
        previously recruited control patients are a potentially valuable source of information.
      </p>
      <p>
        Incorporating these non-concurrent controls requires assumptions about their comparability
        with contemporary patients. Changes in clinical practice, patient characteristics or disease
        severity can create systematic differences between recruitment periods and bias treatment effect
        estimates [1,2].
      </p>
      <p>
        Bayesian borrowing regulates the contribution of historical observations. Asano et al. [3],
        for example, proposed a power prior in which borrowing depends on estimated similarity between
        historical and concurrent control populations. The principle is intuitive: the more compatible
        two populations appear, the more information can be borrowed.
      </p>
      <p>
        But what if two populations differ in their outcomes while the relationships between patient
        characteristics and those outcomes remain unchanged? Rather than comparing whole populations,
        we can ask which components of their underlying clinical processes remain transferable.
      </p>

      <h2>2. Different populations can share clinical mechanisms</h2>
      <p>
        Consider a platform trial of a treatment for patients hospitalized with a respiratory disease.
        The endpoint is 28-day mortality. We use two baseline characteristics: age and disease severity.
        Age may influence severity at admission, and both characteristics influence mortality. Treatment
        is randomized after these characteristics are measured.
      </p>
      <CausalGraph />
      <p>Suppose historical and contemporary control populations have the following distributions.</p>
      <div className="table-scroll">
        <table>
          <thead><tr><th>Patient stratum</th><th>Historical controls</th><th>Concurrent controls</th><th>Conditional mortality</th></tr></thead>
          <tbody>
            <tr><td>Younger, mild disease</td><td>40%</td><td>10%</td><td>5%</td></tr>
            <tr><td>Younger, severe disease</td><td>10%</td><td>40%</td><td>15%</td></tr>
            <tr><td>Older, mild disease</td><td>10%</td><td>40%</td><td>20%</td></tr>
            <tr><td>Older, severe disease</td><td>40%</td><td>10%</td><td>50%</td></tr>
          </tbody>
        </table>
      </div>
      <p className="table-note">
        Table 1. Two populations with identical marginal age and severity distributions but different joint distributions.
      </p>
      <ArticlePlot
        title="The populations differ in composition, not conditional mortality"
        description="Both populations contain 50% older and 50% severely ill patients, but age and severity are associated differently."
        type="bar"
        xLabels={["Young / mild", "Young / severe", "Older / mild", "Older / severe"]}
        yLabel="Population share"
        yMax={0.55}
        yTicks={5}
        formatValue={(value) => `${Math.round(value * 100)}%`}
        showValues
        series={[
          { label: "Historical controls", values: [0.4, 0.1, 0.1, 0.4] },
          { label: "Concurrent controls", values: [0.1, 0.4, 0.4, 0.1] },
        ]}
        caption="Figure 2. Stratum composition in the numerical example."
      />
      <p>
        In each population, 50% of patients are older and 50% have severe disease. Yet older patients
        are more often severely ill in the historical population, while that association is reversed
        in the contemporary population. Applying the same conditional risks gives expected mortality
        of 25.5% historically and 19.5% contemporaneously.
      </p>
      <div className="formula formula-stack" aria-label="Expected mortality calculations">
        <span>Historical: 0.40(0.05) + 0.10(0.15) + 0.10(0.20) + 0.40(0.50) = 25.5%</span>
        <span>Contemporary: 0.10(0.05) + 0.40(0.15) + 0.40(0.20) + 0.10(0.50) = 19.5%</span>
      </div>
      <p>
        A method based only on marginal mortality could interpret this six-point difference as
        incompatibility. Here it arises entirely from population composition. The historical data
        still contain relevant knowledge about how age and severity relate to mortality.
      </p>

      <h2>3. Causal graphs and transportability</h2>
      <p>
        The distinction between population differences and mechanism differences is central to causal
        transportability. Pearl and Bareinboim [4] introduced selection diagrams to represent which
        causal mechanisms may differ across populations. In a platform trial, each recruitment period
        can be treated as a different environment.
      </p>
      <p>For the simplified example, the joint distribution factorizes as:</p>
      <div className="formula">P(X, Z, A, Y) = P(X) × P(Z | X) × P(A) × P(Y | X, Z, A),</div>
      <p>
        where X is age, Z is disease severity, A is randomized treatment and Y is mortality. Each
        conditional distribution represents a distinct part of the data generating process. A period
        may change the age distribution, the age relationship with severity or the conditional mortality
        risk. These components need not change together.
      </p>
      <p>
        If only the distribution of patient characteristics changes, the historical conditional outcome
        model may remain transferable. A change in supportive care, by contrast, may alter mortality
        even after conditioning on age and severity. Work on invariant causal transfer learning likewise
        asks whether stable conditional relationships can be exploited across environments [5,6].
      </p>
      <blockquote>A causal graph makes the transfer assumptions explicit. It does not establish that they are true.</blockquote>

      <h2>4. From population borrowing to selective borrowing</h2>
      <p>
        The conventional Bayesian power prior discounts a historical likelihood using a power parameter
        [7]. For historical data D<sub>H</sub> and contemporary data D<sub>C</sub>:
      </p>
      <div className="formula">
        p(θ | D<sub>C</sub>, D<sub>H</sub>, a) ∝ p<sub>0</sub>(θ) × L(θ | D<sub>C</sub>) × L(θ | D<sub>H</sub>)<sup>a</sup>.
      </div>
      <p>
        The borrowing parameter a ranges from zero to one. Asano et al. [3] assign population
        weights according to compatibility with concurrent controls. A further extension is to assign
        weights to individual conditional mechanisms or parameters and not to whole populations.
      </p>
      <p>
        Let θ<sub>j</sub> be the parameters for clinical mechanism j and k index a historical period.
        A selective power prior could be written as:
      </p>
      <div className="formula">
        p(θ | D<sub>C</sub>, D<sub>H</sub>, W) ∝ p<sub>0</sub>(θ) × ∏<sub>j</sub> [L<sub>C,j</sub>(θ<sub>j</sub>) × ∏<sub>k</sub> L<sub>H,k,j</sub>(θ<sub>j</sub>)<sup>w<sub>kj</sub></sup>].
      </div>
      <p>
        The borrowing matrix W regulates the historical contribution to each mechanism. This requires
        a likelihood that can be decomposed into the relevant conditional components. If weights are
        estimated, their normalization and uncertainty must also be handled.
      </p>
      <h3>Transferring the control outcome mechanism</h3>
      <p>Suppose the conditional mortality mechanism under standard care is stable:</p>
      <div className="formula">
        P<sub>H</sub>(Y = 1 | X, Z, A = 0) = P<sub>C</sub>(Y = 1 | X, Z, A = 0).
      </div>
      <p>
        We can estimate contemporary control mortality by averaging historical conditional mortality
        over the contemporary covariate distribution:
      </p>
      <div className="formula">
        μ<sub>0,C</sub> = Σ<sub>x,z</sub> P<sub>H</sub>(Y = 1 | X = x, Z = z, A = 0) × P<sub>C</sub>(X = x, Z = z).
      </div>
      <p>
        This is standardization. In the example it recovers 19.5%, exactly matching contemporary risk
        under the assumed stable outcome mechanism. It transfers the relationship without transferring
        the historical patient distribution. The approach requires population overlap, consistently
        defined variables and conditional comparability. The new treatment effect must still be estimated
        from contemporary randomized observations.
      </p>

      <h2>5. A computational investigation</h2>
      <p>
        The synthetic platform trial uses the four clinical strata above. It includes 1,000 historical
        controls and equal allocation to contemporary control and experimental treatment. The estimand
        is the absolute reduction in mortality in the contemporary population.
      </p>
      <p>
        Under the null, experimental and control patients have identical conditional mortality. Under
        the alternative, treatment reduces mortality by 35% within every stratum. At the contemporary
        population mix, that is an absolute reduction of about 6.83 percentage points.
      </p>
      <h3>Changes in clinical mechanisms</h3>
      <div className="table-scroll">
        <table>
          <thead><tr><th>Scenario</th><th>Historical population</th><th>Historical outcome mechanism</th></tr></thead>
          <tbody>
            <tr><td>S0</td><td>Comparable</td><td>Stable</td></tr>
            <tr><td>S1</td><td>Different composition</td><td>Stable</td></tr>
            <tr><td>S2</td><td>Different composition</td><td>Older/severe mortality 15 pp higher</td></tr>
            <tr><td>S3</td><td>Different composition</td><td>Older/severe mortality 15 pp lower</td></tr>
            <tr><td>S4</td><td>Different composition</td><td>Mortality 8 pp higher in every stratum</td></tr>
          </tbody>
        </table>
      </div>
      <p className="table-note">Table 2. S4 is a held-out violation of the assumptions used to define selective borrowing.</p>
      <h3>Statistical approaches</h3>
      <div className="table-scroll">
        <table>
          <thead><tr><th>Method</th><th>Historical borrowing</th></tr></thead>
          <tbody>
            <tr><td>Concurrent controls only</td><td>No borrowing. Adjusted for clinical strata</td></tr>
            <tr><td>Naive pooling</td><td>All historical controls without covariate adjustment</td></tr>
            <tr><td>Adjusted full borrowing</td><td>All historical observations, conditional on age and severity</td></tr>
            <tr><td>Adjusted partial borrowing</td><td>50% likelihood discount within every stratum</td></tr>
            <tr><td>Selective borrowing</td><td>Full borrowing in three strata, with none in older/severe patients</td></tr>
          </tbody>
        </table>
      </div>
      <p>
        The selective rule encodes a hypothetical clinical concern that older, severely ill patients
        are especially sensitive to changes in supportive care. It is fixed before simulation and does
        not observe the true probabilities. Its performance must be interpreted relative to that
        prespecified assumption.
      </p>

      <h2>6. Implementing selective Bayesian borrowing</h2>
      <p>
        With a binary endpoint, deaths in each stratum follow a binomial distribution. Independent
        Beta(1,1) priors give the following posterior control risk in stratum j:
      </p>
      <div className="formula">
        θ<sub>C,j</sub> | D ∼ Beta(1 + y<sub>C,j</sub> + w<sub>j</sub>y<sub>H,j</sub>, 1 + n<sub>C,j</sub> − y<sub>C,j</sub> + w<sub>j</sub>(n<sub>H,j</sub> − y<sub>H,j</sub>)).
      </div>
      <CodeSnippet code={controlRiskCode} language="Python" caption="Stratum-specific posterior calculation and standardization to the contemporary population." />
      <p>The strategies differ only in their historical borrowing vectors.</p>
      <CodeSnippet code={borrowingCode} language="Python" caption="Prespecified borrowing weights and the contemporary target distribution." />
      <p>
        The contemporary population distribution does not change with the borrowing strategy. The
        simulation combines standardized control and experimental risks and uses a normal approximation
        to their posterior contrast for computational efficiency.
      </p>

      <h2>7. Does selective borrowing improve statistical validity?</h2>
      <p>
        Efficacy is initially declared when the posterior probability of mortality reduction exceeds
        97.5%. With 200 contemporary controls and 200 experimental patients, each scenario is evaluated
        in 100,000 trials under the null hypothesis.
      </p>
      <div className="table-scroll compact-table">
        <table>
          <thead><tr><th>Scenario</th><th>CC only</th><th>Naive pooling</th><th>Adjusted full</th><th>Adjusted partial</th><th>Selective</th></tr></thead>
          <tbody>
            <tr><td>S0</td><td>2.29%</td><td>2.31%</td><td>1.43%</td><td>1.22%</td><td>1.48%</td></tr>
            <tr><td>S1</td><td>2.17%</td><td>34.73%</td><td>1.50%</td><td>1.30%</td><td>1.47%</td></tr>
            <tr><td>S2</td><td>2.20%</td><td>88.13%</td><td>4.38%</td><td>3.74%</td><td>1.50%</td></tr>
            <tr><td>S3</td><td>2.21%</td><td>2.23%</td><td>0.43%</td><td>0.40%</td><td>1.52%</td></tr>
            <tr><td>S4</td><td>2.19%</td><td>95.14%</td><td>27.64%</td><td>15.53%</td><td>18.98%</td></tr>
          </tbody>
        </table>
      </div>
      <p className="table-note">Table 3. Estimated one-sided type I error from the synthetic experiments.</p>
      <p>
        When only composition changes, covariate adjustment restores validity. When the older/severe
        mechanism changes, full and partial borrowing become less reliable. Selective borrowing avoids
        that bias because it excludes the suspect stratum. In S4, however, mortality shifts across every
        stratum and selective borrowing also fails. Its protection depends on correctly identifying the
        transferable mechanisms.
      </p>

      <h2>8. How many patients can knowledge transfer save?</h2>
      <p>
        Recruitment should be compared only after methods meet the same statistical requirements. The
        design therefore requires at least 80% power and one-sided type I error no greater than 2.5%.
        The efficacy threshold is calibrated across S0–S3 and evaluated in independent simulation
        batches, with 20,000 trials per scenario for calibration and evaluation.
      </p>
      <div className="table-scroll">
        <table>
          <thead><tr><th>Method</th><th>Required new patients</th><th>Maximum type I error</th><th>Minimum power</th></tr></thead>
          <tbody>
            <tr><td>Concurrent controls only</td><td>920</td><td>2.26%</td><td>81.44%</td></tr>
            <tr><td>Naive pooling</td><td>No qualifying design</td><td>—</td><td>—</td></tr>
            <tr><td>Adjusted full borrowing</td><td>No qualifying design</td><td>—</td><td>—</td></tr>
            <tr><td>Adjusted partial borrowing</td><td>1,520</td><td>2.21%</td><td>80.18%</td></tr>
            <tr><td>Selective borrowing</td><td>760</td><td>2.24%</td><td>80.58%</td></tr>
          </tbody>
        </table>
      </div>
      <p className="table-note">Table 4. Smallest qualifying configuration on the tested grid of 200–1,600 new patients.</p>
      <p>
        Under these assumptions, selective borrowing reduces recruitment from 920 to 760 patients,
        a 17.4% reduction. But the held-out S4 scenario exposes the price of a wrong transportability
        assumption: the calibrated selective design falsely declares efficacy in about 23.1% of null
        trials, compared with about 2.2% for concurrent controls alone.
      </p>
      <blockquote>Efficiency gains are credible only within the set of mechanism changes the design can withstand.</blockquote>

      <h2>9. Where this fits within existing research</h2>
      <p>
        Covariate adjusted Bayesian borrowing is already an established research area. Han et al. [8]
        proposed hierarchical Bayesian models that incorporate patient-level prognostic characteristics.
        Later work combined covariate adjustment with dynamic borrowing [9], and Park [10] proposed
        covariate adjusted self-adapting mixture priors.
      </p>
      <p>
        The perspective explored here is the explicit use of causal graphs to organize selective
        knowledge transfer assumptions. A more advanced implementation could use separate hierarchical
        borrowing parameters for clinically distinct mechanisms, sharing stable parameters while leaving
        incompatible ones population.
      </p>
      <p>
        The present experiment uses fixed strata and prespecified weights. It illustrates a principle.It does not show that a causal Bayesian network outperforms established covariate adjusted or
        dynamically robust methods.
      </p>

      <h2>10. Conclusion</h2>
      <p>
        Differences between historical and contemporary populations do not imply that all their clinical
        information is incompatible. Causal graphs help distinguish changes in population composition
        from changes in the relationships that generate outcomes.
      </p>
      <p>
        Combined with Bayesian borrowing, this view may preserve stable clinical knowledge while limiting
        the influence of incompatible information. The computational example shows both the possible
        efficiency gain and the consequences of a mistaken transfer assumption.
      </p>
      <blockquote>The future of historical borrowing may lie in transferring the right clinical knowledge.</blockquote>

      <section className="references">
        <p className="label">References</p>
        <ol>
          <li>Dodd LE, Freidlin B, Korn EL. Platform Trials—Beware the Noncomparable Control Group. <em>New England Journal of Medicine</em>. 2021. <a href="https://doi.org/10.1056/NEJMc2102446" target="_blank" rel="noreferrer">doi:10.1056/NEJMc2102446</a>.</li>
          <li>Bofill Roig M, et al. On the use of non-concurrent controls in platform trials: a scoping review. <em>Trials</em>. 2023;24:408. <a href="https://doi.org/10.1186/s13063-023-07398-7" target="_blank" rel="noreferrer">doi:10.1186/s13063-023-07398-7</a>.</li>
          <li>Asano J, Sato H, Watanabe S, Hirakawa A. Bayesian Power Prior in Platform Trials With Non-Concurrent Control for Binary Outcomes: Development and Comparative Evaluation. <em>Statistics in Medicine</em>. 2026;45:e70387. <a href="https://doi.org/10.1002/sim.70387" target="_blank" rel="noreferrer">doi:10.1002/sim.70387</a>.</li>
          <li>Pearl J, Bareinboim E. External Validity: From Do-Calculus to Transportability Across Populations. <em>Statistical Science</em>. 2014;29:579–595. <a href="https://doi.org/10.1214/14-STS486" target="_blank" rel="noreferrer">doi:10.1214/14-STS486</a>.</li>
          <li>Rojas-Carulla M, Schölkopf B, Turner R, Peters J. Invariant Models for Causal Transfer Learning. <em>Journal of Machine Learning Research</em>. 2018;19(36):1–34. <a href="https://www.jmlr.org/papers/v19/16-432.html" target="_blank" rel="noreferrer">Article</a>.</li>
          <li>Parascandolo G, Kilbertus N, Rojas-Carulla M, Schölkopf B. Learning Independent Causal Mechanisms. <em>Proceedings of Machine Learning Research</em>. 2018;80:4036–4044. <a href="https://proceedings.mlr.press/v80/parascandolo18a.html" target="_blank" rel="noreferrer">Article</a>.</li>
          <li>Ibrahim JG, Chen MH. Power Prior Distributions for Regression Models. <em>Statistical Science</em>. 2000;15:46–60. <a href="https://doi.org/10.1214/ss/1009212673" target="_blank" rel="noreferrer">doi:10.1214/ss/1009212673</a>.</li>
          <li>Han B, Zhan J, Zhong ZJ, Liu D, Lindborg S. Covariate adjusted borrowing of historical control data in randomized clinical trials. <em>Pharmaceutical Statistics</em>. 2017. <a href="https://doi.org/10.1002/pst.1815" target="_blank" rel="noreferrer">doi:10.1002/pst.1815</a>.</li>
          <li>Dynamic borrowing of historical controls adjusting for covariates in vaccine efficacy clinical trials. <em>Pharmaceutical Statistics</em>. 2024. <a href="https://doi.org/10.1002/pst.2384" target="_blank" rel="noreferrer">doi:10.1002/pst.2384</a>.</li>
          <li>Park Y. Dynamic borrowing via covariate adjusted self-adapting mixture priors in clinical trials. <em>Statistical Methods in Medical Research</em>. 2026. <a href="https://doi.org/10.1177/09622802261505243" target="_blank" rel="noreferrer">doi:10.1177/09622802261505243</a>.</li>
        </ol>
      </section>
    </div>
  );
}

